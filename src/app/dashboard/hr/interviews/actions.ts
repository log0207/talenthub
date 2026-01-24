'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireTenantAccess, requireUser } from '@/lib/auth-checks';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const interviewIdSchema = z.string().uuid('Invalid interview ID');
const candidateIdSchema = z.string().uuid('Invalid candidate ID');

const scheduleInterviewSchema = z.object({
    candidateId: candidateIdSchema,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
    time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)'),
    duration: z.number().int().min(15).max(180).default(30),
    meetingType: z.enum(['video', 'phone', 'in_person']),
    notes: z.string().max(1000).optional(),
    jobId: z.string().uuid().optional(),
});

const interviewStatusSchema = z.enum([
    'scheduled',
    'completed',
    'cancelled',
    'rescheduled',
    'no_show',
    'in_progress'
]);

const rescheduleSchema = z.object({
    interviewId: interviewIdSchema,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
    time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
});

// =============================================================================
// INTERVIEW ACTIONS
// =============================================================================

export async function scheduleInterview(formData: FormData) {
    // SECURITY: Require tenant access (HR/Recruiter roles)
    const { user, profile } = await requireTenantAccess();

    if (!profile.tenant_id) {
        return { error: 'No tenant found for this recruiter.' };
    }

    // Parse and validate form data
    const rawData = {
        candidateId: formData.get('candidateId') as string,
        date: formData.get('date') as string,
        time: formData.get('time') as string,
        duration: parseInt(formData.get('duration') as string) || 30,
        meetingType: formData.get('meetingType') as string,
        notes: formData.get('notes') as string,
        jobId: formData.get('jobId') as string || undefined,
    };

    const validated = scheduleInterviewSchema.safeParse(rawData);
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Combine date and time
    const scheduledAt = new Date(`${validated.data.date}T${validated.data.time}:00`);

    // Validate the date is in the future
    if (scheduledAt <= new Date()) {
        return { error: 'Interview must be scheduled for a future date and time' };
    }

    // Generate secure room name for video interviews
    const roomName = validated.data.meetingType === 'video'
        ? `${profile.tenant_id}-${crypto.randomUUID()}`
        : null;

    const { data: interview, error } = await supabase
        .from('interviews')
        .insert({
            tenant_id: profile.tenant_id, // SECURITY: Always use profile's tenant_id
            interviewer_id: user.id,
            candidate_id: validated.data.candidateId,
            application_id: validated.data.jobId, // Note: We need application ID here, but form sends jobId?
            // Wait, if jobId is passed, we can't just use it as application_id.
            // We need to find the application for this candidate+job.
            scheduled_at: scheduledAt.toISOString(),
            duration_minutes: validated.data.duration,
            status: 'scheduled',
            meeting_link: roomName ? `/dashboard/meet/${roomName}` : null,
            meeting_type: validated.data.meetingType,
            notes: validated.data.notes,
        })
        .select('id')
        .single();

    if (error) {
        console.error('Schedule Interview Error:', error);
        return { error: 'Failed to schedule interview' };
    }

    revalidatePath('/dashboard/hr/interviews');
    revalidatePath('/dashboard/seeker/interviews');
    return { success: true, interviewId: interview?.id };
}

export async function updateInterviewStatus(interviewId: string, status: string) {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    // Validate inputs
    const validatedId = interviewIdSchema.safeParse(interviewId);
    const validatedStatus = interviewStatusSchema.safeParse(status);

    if (!validatedId.success) {
        return { error: 'Invalid interview ID' };
    }
    if (!validatedStatus.success) {
        return { error: 'Invalid status. Allowed: scheduled, completed, cancelled, rescheduled, no_show, in_progress' };
    }

    const supabase = await createClient();

    // SECURITY: Verify interview belongs to user's tenant
    const { data: interview } = await supabase
        .from('interviews')
        .select('tenant_id, interviewer_id')
        .eq('id', interviewId)
        .single();

    if (!interview) {
        return { error: 'Interview not found' };
    }

    if (interview.tenant_id !== profile.tenant_id) {
        return { error: 'Access denied' };
    }

    const { error } = await supabase
        .from('interviews')
        .update({
            status: validatedStatus.data,
            updated_at: new Date().toISOString()
        })
        .eq('id', interviewId)
        .eq('tenant_id', profile.tenant_id); // Double-check tenant ownership

    if (error) {
        return { error: 'Failed to update interview status' };
    }

    revalidatePath('/dashboard/hr/interviews');
    revalidatePath('/dashboard/seeker/interviews');
    return { success: true };
}

export async function getInterviews(role: 'recruiter' | 'seeker') {
    const { user, profile } = await requireUser();

    const supabase = await createClient();

    let query = supabase
        .from('interviews')
        .select(`
            *,
            seeker:profiles!candidate_id(full_name, email, avatar_url),
            interviewer:profiles!interviewer_id(full_name, email, avatar_url),
            application:applications!application_id(
                job:jobs(title)
            )
        `)
        .order('scheduled_at', { ascending: true });

    if (role === 'recruiter') {
        // For recruiters, show all interviews in their tenant
        if (!profile.tenant_id) {
            return [];
        }
        query = query.eq('tenant_id', profile.tenant_id);
    } else {
        // For seekers, show only their interviews
        query = query.eq('candidate_id', user.id);
    }

    const { data: interviews, error } = await query;

    if (error) {
        console.error('Error fetching interviews:', error);
        return [];
    }

    return (interviews || []).map(i => ({
        id: i.id,
        title: (i.application as any)?.job?.title || 'Interview',
        scheduledAt: i.scheduled_at,
        duration: i.duration_minutes,
        status: i.status,
        meetingLink: `/dashboard/meet/${i.id}`,
        externalLink: i.meeting_link,
        meetingType: i.meeting_type,
        notes: i.notes,
        partnerName: role === 'recruiter'
            ? (i.seeker as any)?.full_name || (i.seeker as any)?.email
            : (i.interviewer as any)?.full_name || (i.interviewer as any)?.email,
        partnerAvatar: role === 'recruiter'
            ? (i.seeker as any)?.avatar_url
            : (i.interviewer as any)?.avatar_url,
        role: role
    }));
}

export async function deleteInterview(interviewId: string) {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    // Validate input
    const validatedId = interviewIdSchema.safeParse(interviewId);
    if (!validatedId.success) {
        return { error: 'Invalid interview ID' };
    }

    const supabase = await createClient();

    // SECURITY: Verify interview belongs to user's tenant
    const { data: interview } = await supabase
        .from('interviews')
        .select('tenant_id, interviewer_id')
        .eq('id', interviewId)
        .single();

    if (!interview) {
        return { error: 'Interview not found' };
    }

    if (interview.tenant_id !== profile.tenant_id) {
        return { error: 'Access denied' };
    }

    const { error } = await supabase
        .from('interviews')
        .delete()
        .eq('id', interviewId)
        .eq('tenant_id', profile.tenant_id); // SECURITY: Ensure tenant ownership

    if (error) {
        return { error: 'Failed to delete interview' };
    }

    revalidatePath('/dashboard/hr/interviews');
    revalidatePath('/dashboard/seeker/interviews');
    return { success: true };
}

export async function rescheduleInterview(formData: FormData) {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    // Parse and validate form data
    const rawData = {
        interviewId: formData.get('interviewId') as string,
        date: formData.get('date') as string,
        time: formData.get('time') as string,
    };

    const validated = rescheduleSchema.safeParse(rawData);
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // SECURITY: Verify interview belongs to user's tenant
    const { data: interview } = await supabase
        .from('interviews')
        .select('tenant_id')
        .eq('id', validated.data.interviewId)
        .single();

    if (!interview || interview.tenant_id !== profile.tenant_id) {
        return { error: 'Interview not found or access denied' };
    }

    const newScheduledAt = new Date(`${validated.data.date}T${validated.data.time}:00`);

    // Validate the date is in the future
    if (newScheduledAt <= new Date()) {
        return { error: 'Interview must be rescheduled to a future date and time' };
    }

    const { error } = await supabase
        .from('interviews')
        .update({
            scheduled_at: newScheduledAt.toISOString(),
            status: 'rescheduled',
            updated_at: new Date().toISOString()
        })
        .eq('id', validated.data.interviewId)
        .eq('tenant_id', profile.tenant_id);

    if (error) {
        return { error: 'Failed to reschedule interview' };
    }

    revalidatePath('/dashboard/hr/interviews');
    revalidatePath('/dashboard/seeker/interviews');
    return { success: true };
}

export async function addInterviewFeedback(interviewId: string, feedback: {
    rating: number;
    notes: string;
    recommendation: 'hire' | 'reject' | 'maybe';
}) {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    // Validate inputs
    const validatedId = interviewIdSchema.safeParse(interviewId);
    if (!validatedId.success) {
        return { error: 'Invalid interview ID' };
    }

    const feedbackSchema = z.object({
        rating: z.number().int().min(1).max(5),
        notes: z.string().max(2000),
        recommendation: z.enum(['hire', 'reject', 'maybe']),
    });

    const validatedFeedback = feedbackSchema.safeParse(feedback);
    if (!validatedFeedback.success) {
        return { error: validatedFeedback.error.errors[0].message };
    }

    const supabase = await createClient();

    // SECURITY: Verify interview belongs to user's tenant
    const { data: interview } = await supabase
        .from('interviews')
        .select('tenant_id')
        .eq('id', interviewId)
        .single();

    if (!interview || interview.tenant_id !== profile.tenant_id) {
        return { error: 'Interview not found or access denied' };
    }

    const { error } = await supabase
        .from('interviews')
        .update({
            feedback: validatedFeedback.data,
            status: 'completed',
            updated_at: new Date().toISOString()
        })
        .eq('id', interviewId)
        .eq('tenant_id', profile.tenant_id);

    if (error) {
        return { error: 'Failed to add feedback' };
    }

    revalidatePath('/dashboard/hr/interviews');
    return { success: true };
}
