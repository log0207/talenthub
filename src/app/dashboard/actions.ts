'use server';

import { createClient } from '@/lib/supabase/server';
import { generateJitsiJwt } from '@/lib/jitsi-server';
import { requireUser } from '@/lib/auth-checks';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const roomNameSchema = z.string().min(1, 'Room name is required').max(200);

// =============================================================================
// INTERVIEW TOKEN GENERATION
// =============================================================================

/**
 * @security CRITICAL: Generates Jitsi JWT only for verified interview participants
 * @param roomName - The Jitsi room name (format: tenantId-interviewId or similar)
 * @returns JWT token for Jitsi authentication
 */
export async function getInterviewToken(roomName: string) {
    // Validate room name format
    const validatedRoom = roomNameSchema.safeParse(roomName);
    if (!validatedRoom.success) {
        throw new Error('Invalid room name');
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Not authenticated');
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, email, avatar_url, role')
        .eq('id', user.id)
        .single();

    if (!profile) {
        throw new Error('Profile not found');
    }

    // SECURITY: Extract interview ID from room name and verify participant
    // Room name format is typically: tenantId-interviewId or just interviewId
    const parts = roomName.split('-');
    const interviewId = parts.length > 1 ? parts[parts.length - 1] : parts[0];

    // Validate interviewId is a valid UUID
    const uuidSchema = z.string().uuid();
    const validatedInterviewId = uuidSchema.safeParse(interviewId);

    if (!validatedInterviewId.success) {
        // If not a valid UUID, might be a legacy room - check if user is staff
        if (['recruiter', 'admin', 'hr_admin', 'system'].includes(profile.role)) {
            // Staff can create ad-hoc rooms, but log this
            console.log(`[AUDIT] Staff member ${user.id} accessing non-interview room: ${roomName}`);
        } else {
            throw new Error('Invalid interview room');
        }
    } else {
        // SECURITY: Verify user is a participant in this interview
        const { data: interview, error: interviewError } = await supabase
            .from('interviews')
            .select('id, candidate_id, interviewer_id, tenant_id, status')
            .eq('id', interviewId)
            .single();

        if (interviewError || !interview) {
            throw new Error('Interview not found');
        }

        // Check if user is either the candidate or interviewer
        const isCandidate = interview.candidate_id === user.id;
        const isInterviewer = interview.interviewer_id === user.id;

        // For staff roles, also check tenant membership
        let isTenantStaff = false;
        if (['recruiter', 'admin', 'hr_admin'].includes(profile.role)) {
            const { data: userProfile } = await supabase
                .from('profiles')
                .select('tenant_id')
                .eq('id', user.id)
                .single();
            
            isTenantStaff = userProfile?.tenant_id === interview.tenant_id;
        }

        // System admins can access any interview
        const isSystemAdmin = profile.role === 'system';

        if (!isCandidate && !isInterviewer && !isTenantStaff && !isSystemAdmin) {
            console.error(`[SECURITY] Unauthorized interview access attempt: User ${user.id} tried to access interview ${interviewId}`);
            throw new Error('Forbidden: You are not a participant in this interview');
        }

        // Check interview status - don't allow access to cancelled interviews
        if (interview.status === 'cancelled') {
            throw new Error('This interview has been cancelled');
        }

        // Log successful access
        console.log(`[AUDIT] Interview access granted: User ${user.id} (${profile.role}) accessing interview ${interviewId}`);
    }

    // Generate JWT - moderator privileges for recruiters/staff
    const token = generateJitsiJwt({
        id: user.id,
        name: profile.full_name || 'User',
        email: profile.email || user.email || 'guest@example.com',
        avatar: profile.avatar_url,
        moderator: ['recruiter', 'admin', 'hr_admin', 'system'].includes(profile.role)
    }, roomName);

    return token;
}

/**
 * @security Get interview details for the meeting page
 * Only returns details if user is a participant
 */
export async function getInterviewDetails(interviewId: string) {
    const { user, profile } = await requireUser();
    
    const validatedId = z.string().uuid().safeParse(interviewId);
    if (!validatedId.success) {
        return null;
    }

    const supabase = await createClient();

    const { data: interview } = await supabase
        .from('interviews')
        .select(`
            id,
            scheduled_at,
            duration_minutes,
            status,
            meeting_type,
            notes,
            candidate:profiles!candidate_id(id, full_name, email, avatar_url),
            interviewer:profiles!interviewer_id(id, full_name, email, avatar_url),
            job:jobs(id, title)
        `)
        .eq('id', interviewId)
        .single();

    if (!interview) {
        return null;
    }

    // SECURITY: Verify access
    const isParticipant = 
        (interview.candidate as any)?.id === user.id ||
        (interview.interviewer as any)?.id === user.id;
    
    const isSystemAdmin = profile.role === 'system';

    // Check tenant membership for staff
    let isTenantStaff = false;
    if (['recruiter', 'admin', 'hr_admin'].includes(profile.role) && profile.tenant_id) {
        const { data: interviewFull } = await supabase
            .from('interviews')
            .select('tenant_id')
            .eq('id', interviewId)
            .single();
        
        isTenantStaff = interviewFull?.tenant_id === profile.tenant_id;
    }

    if (!isParticipant && !isSystemAdmin && !isTenantStaff) {
        return null;
    }

    return interview;
}

// =============================================================================
// RECRUITER PROFILE ACTIONS
// =============================================================================

const recruiterProfileSchema = z.object({
    company_name: z.string().min(2, 'Company name must be at least 2 characters').max(100),
    description: z.string().max(500).optional(),
    website: z.string().url().optional().or(z.literal('')),
    industry: z.string().max(50).optional(),
    company_size: z.string().max(20).optional(),
    founded_year: z.number().int().min(1800).max(new Date().getFullYear()).optional().nullable(),
    headquarters: z.string().max(100).optional(),
    company_type: z.string().max(50).optional(),
    linkedin_url: z.string().url().optional().or(z.literal('')),
    about: z.string().max(5000).optional(),
    benefits: z.array(z.string()).optional(),
    contact_email: z.string().email().optional().or(z.literal('')),
    contact_phone: z.string().max(20).optional(),
    hr_name: z.string().max(100).optional(),
    hr_email: z.string().email().optional().or(z.literal('')),
    hr_phone: z.string().max(20).optional(),
});

export async function updateRecruiterProfile(formData: FormData) {
    const { user, profile } = await requireUser();

    // Only recruiters and admins can update company profile
    if (!['recruiter', 'admin', 'hr_admin', 'system'].includes(profile.role)) {
        return { error: 'Forbidden: Only recruiters can update company profile' };
    }

    if (!profile.tenant_id) {
        return { error: 'No tenant associated with your profile' };
    }

    // Parse form data
    const rawData = {
        company_name: formData.get('company_name') as string,
        description: formData.get('description') as string || undefined,
        website: formData.get('website') as string || undefined,
        industry: formData.get('industry') as string || undefined,
        company_size: formData.get('company_size') as string || undefined,
        founded_year: formData.get('founded_year') ? parseInt(formData.get('founded_year') as string) : null,
        headquarters: formData.get('headquarters') as string || undefined,
        company_type: formData.get('company_type') as string || undefined,
        linkedin_url: formData.get('linkedin_url') as string || undefined,
        about: formData.get('about') as string || undefined,
        benefits: formData.get('benefits') ? (formData.get('benefits') as string).split(',').map(s => s.trim()).filter(Boolean) : undefined,
        contact_email: formData.get('contact_email') as string || undefined,
        contact_phone: formData.get('contact_phone') as string || undefined,
        hr_name: formData.get('hr_name') as string || undefined,
        hr_email: formData.get('hr_email') as string || undefined,
        hr_phone: formData.get('hr_phone') as string || undefined,
    };

    const validated = recruiterProfileSchema.safeParse(rawData);
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Update tenant with company information
    const { error } = await supabase
        .from('tenants')
        .update({
            name: validated.data.company_name,
            config: {
                description: validated.data.description,
                website: validated.data.website,
                industry: validated.data.industry,
                company_size: validated.data.company_size,
                founded_year: validated.data.founded_year,
                headquarters: validated.data.headquarters,
                company_type: validated.data.company_type,
                linkedin_url: validated.data.linkedin_url,
                about: validated.data.about,
                benefits: validated.data.benefits,
                contact_email: validated.data.contact_email,
                contact_phone: validated.data.contact_phone,
                hr_name: validated.data.hr_name,
                hr_email: validated.data.hr_email,
                hr_phone: validated.data.hr_phone,
            },
            updated_at: new Date().toISOString(),
        })
        .eq('id', profile.tenant_id);

    if (error) {
        console.error('Error updating recruiter profile:', error);
        return { error: 'Failed to update company profile' };
    }

    return { success: true };
}

// =============================================================================
// SEEKER PROFILE ACTIONS
// =============================================================================

const seekerProfileSchema = z.object({
    headline: z.string().max(150).optional(),
    bio: z.string().max(2000).optional(),
    phone: z.string().max(20).optional(),
    location: z.string().max(100).optional(),
    experience_years: z.number().int().min(0).max(50).optional().nullable(),
    current_company: z.string().max(100).optional(),
    current_role: z.string().max(100).optional(),
    expected_salary: z.number().int().positive().optional().nullable(),
    notice_period: z.string().max(50).optional(),
    resume_url: z.string().url().optional().or(z.literal('')),
    skills: z.array(z.string().max(50)).max(30).optional(),
    portfolio_url: z.string().url().optional().or(z.literal('')),
    linkedin_url: z.string().url().optional().or(z.literal('')),
    github_url: z.string().url().optional().or(z.literal('')),
    preferred_locations: z.array(z.string().max(50)).max(10).optional(),
    job_types: z.array(z.string().max(20)).max(5).optional(),
});

export async function updateSeekerProfile(formData: FormData) {
    const { user, profile } = await requireUser();

    // Only candidates can update seeker profile
    if (profile.role !== 'candidate') {
        return { error: 'Forbidden: Only candidates can update seeker profile' };
    }

    // Parse form data
    const rawData = {
        headline: formData.get('headline') as string || undefined,
        bio: formData.get('bio') as string || undefined,
        phone: formData.get('phone') as string || undefined,
        location: formData.get('location') as string || undefined,
        experience_years: formData.get('experience_years') ? parseInt(formData.get('experience_years') as string) : null,
        current_company: formData.get('current_company') as string || undefined,
        current_role: formData.get('current_role') as string || undefined,
        expected_salary: formData.get('expected_salary') ? parseInt(formData.get('expected_salary') as string) : null,
        notice_period: formData.get('notice_period') as string || undefined,
        resume_url: formData.get('resume_url') as string || undefined,
        skills: formData.get('skills') ? (formData.get('skills') as string).split(',').map(s => s.trim()).filter(Boolean) : undefined,
        portfolio_url: formData.get('portfolio_url') as string || undefined,
        linkedin_url: formData.get('linkedin_url') as string || undefined,
        github_url: formData.get('github_url') as string || undefined,
        preferred_locations: formData.get('preferred_locations') ? (formData.get('preferred_locations') as string).split(',').map(s => s.trim()).filter(Boolean) : undefined,
        job_types: formData.getAll('job_types').map(j => j as string).filter(Boolean),
    };

    const validated = seekerProfileSchema.safeParse(rawData);
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Update profile
    const { error } = await supabase
        .from('profiles')
        .update({
            headline: validated.data.headline,
            bio: validated.data.bio,
            phone: validated.data.phone,
            location: validated.data.location,
            experience_years: validated.data.experience_years,
            current_company: validated.data.current_company,
            current_role: validated.data.current_role,
            expected_salary: validated.data.expected_salary,
            notice_period: validated.data.notice_period,
            resume_url: validated.data.resume_url,
            skills: validated.data.skills,
            portfolio_url: validated.data.portfolio_url,
            linkedin_url: validated.data.linkedin_url,
            github_url: validated.data.github_url,
            preferred_locations: validated.data.preferred_locations,
            job_types: validated.data.job_types,
            updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

    if (error) {
        console.error('Error updating seeker profile:', error);
        return { error: 'Failed to update profile' };
    }

    return { success: true };
}
