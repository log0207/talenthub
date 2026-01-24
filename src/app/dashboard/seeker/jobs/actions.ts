'use server';

import { createClient } from '@/lib/supabase/server';
import { PLAN_LIMITS } from '@/lib/plans';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireCandidate } from '@/lib/auth-checks';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const jobIdSchema = z.string().uuid('Invalid job ID');
const applicationIdSchema = z.string().uuid('Invalid application ID');

const applyToJobSchema = z.object({
    jobId: jobIdSchema,
    cover_letter: z.string().max(5000, 'Cover letter too long').optional(),
});

// =============================================================================
// JOB APPLICATION ACTIONS
// =============================================================================

export async function applyToJob(formData: FormData) {
    // SECURITY: Require candidate role
    const { user, profile } = await requireCandidate();

    // Parse and validate form data
    const rawData = {
        jobId: formData.get('jobId') as string,
        cover_letter: formData.get('cover_letter') as string || undefined,
    };

    const validated = applyToJobSchema.safeParse(rawData);
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Check if job exists and is active
    const { data: job } = await supabase
        .from('jobs')
        .select('id, tenant_id, status')
        .eq('id', validated.data.jobId)
        .single();

    if (!job) {
        return { error: 'Job not found' };
    }

    if (job.status !== 'active') {
        return { error: 'This job is no longer accepting applications' };
    }

    // Get user's subscription plan from profile
    const plan = profile.subscription_plan || 'Free';
    const limits = PLAN_LIMITS.seeker[plan as keyof typeof PLAN_LIMITS.seeker] || PLAN_LIMITS.seeker.Free;
    const applicationLimit = limits.applications_per_month;

    // Check plan limits
    if (applicationLimit !== -1) {
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { count, error: countError } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('candidate_id', user.id)
            .gte('created_at', startOfMonth.toISOString());

        if (!countError && (count || 0) >= applicationLimit) {
            return { error: 'Application limit reached for this month. Please upgrade your plan.' };
        }
    }

    // Check if already applied
    const { data: existingApplication } = await supabase
        .from('applications')
        .select('id')
        .eq('job_id', validated.data.jobId)
        .eq('candidate_id', user.id)
        .single();

    if (existingApplication) {
        return { error: 'You have already applied to this job.' };
    }

    // Create application
    const { error: insertError } = await supabase
        .from('applications')
        .insert({
            job_id: validated.data.jobId,
            candidate_id: user.id,
            tenant_id: job.tenant_id, // SECURITY: Use job's tenant_id, not user-provided
            cover_letter: validated.data.cover_letter,
            status: 'pending',
        });

    if (insertError) {
        console.error('Apply error:', insertError);
        return { error: 'Failed to submit application' };
    }

    revalidatePath('/dashboard/seeker/applications');
    redirect('/dashboard/seeker/applications');
}

export async function withdrawApplication(applicationId: string) {
    // SECURITY: Require candidate role
    const { user } = await requireCandidate();

    // Validate input
    const validated = applicationIdSchema.safeParse(applicationId);
    if (!validated.success) {
        return { error: 'Invalid application ID' };
    }

    const supabase = await createClient();

    // SECURITY: Verify application belongs to user
    const { data: application } = await supabase
        .from('applications')
        .select('candidate_id, status')
        .eq('id', applicationId)
        .single();

    if (!application) {
        return { error: 'Application not found' };
    }

    if (application.candidate_id !== user.id) {
        return { error: 'Access denied' };
    }

    // Check if application can be withdrawn
    if (['accepted', 'rejected', 'hired'].includes(application.status)) {
        return { error: 'Cannot withdraw application in current status' };
    }

    const { error } = await supabase
        .from('applications')
        .update({ 
            status: 'withdrawn',
            updated_at: new Date().toISOString()
        })
        .eq('id', applicationId)
        .eq('candidate_id', user.id); // SECURITY: Ensure ownership

    if (error) {
        console.error('Withdraw error:', error);
        return { error: 'Failed to withdraw application' };
    }

    revalidatePath('/dashboard/seeker/applications');
    return { success: true };
}

export async function getMyApplications() {
    const { user } = await requireCandidate();

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('applications')
        .select(`
            *,
            job:jobs(id, title, location, job_type, tenant:tenants(name))
        `)
        .eq('candidate_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching applications:', error);
        return { applications: [], error: error.message };
    }

    return { applications: data || [] };
}

export async function getSavedJobs() {
    const { user } = await requireCandidate();

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('saved_jobs')
        .select(`
            id,
            created_at,
            job:jobs(id, title, location, job_type, salary_min, salary_max, tenant:tenants(name))
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching saved jobs:', error);
        return { savedJobs: [], error: error.message };
    }

    return { savedJobs: data || [] };
}

export async function saveJob(jobId: string) {
    const { user } = await requireCandidate();

    // Validate input
    const validated = jobIdSchema.safeParse(jobId);
    if (!validated.success) {
        return { error: 'Invalid job ID' };
    }

    const supabase = await createClient();

    // Check if job exists
    const { data: job } = await supabase
        .from('jobs')
        .select('id')
        .eq('id', jobId)
        .single();

    if (!job) {
        return { error: 'Job not found' };
    }

    // Check if already saved
    const { data: existing } = await supabase
        .from('saved_jobs')
        .select('id')
        .eq('job_id', jobId)
        .eq('user_id', user.id)
        .single();

    if (existing) {
        return { error: 'Job already saved' };
    }

    const { error } = await supabase
        .from('saved_jobs')
        .insert({
            job_id: jobId,
            user_id: user.id,
        });

    if (error) {
        console.error('Save job error:', error);
        return { error: 'Failed to save job' };
    }

    revalidatePath('/dashboard/seeker/jobs');
    return { success: true };
}

export async function unsaveJob(jobId: string) {
    const { user } = await requireCandidate();

    // Validate input
    const validated = jobIdSchema.safeParse(jobId);
    if (!validated.success) {
        return { error: 'Invalid job ID' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('saved_jobs')
        .delete()
        .eq('job_id', jobId)
        .eq('user_id', user.id);

    if (error) {
        console.error('Unsave job error:', error);
        return { error: 'Failed to unsave job' };
    }

    revalidatePath('/dashboard/seeker/jobs');
    return { success: true };
}

export async function getApplicationStats() {
    const { user } = await requireCandidate();

    const supabase = await createClient();

    const [
        { count: totalApplications },
        { count: pendingApplications },
        { count: interviewingApplications },
        { count: savedJobsCount },
    ] = await Promise.all([
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('candidate_id', user.id),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('candidate_id', user.id).eq('status', 'pending'),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('candidate_id', user.id).eq('status', 'interviewing'),
        supabase.from('saved_jobs').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    ]);

    return {
        totalApplications: totalApplications || 0,
        pendingApplications: pendingApplications || 0,
        interviewingApplications: interviewingApplications || 0,
        savedJobsCount: savedJobsCount || 0,
    };
}
