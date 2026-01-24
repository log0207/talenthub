'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireTenantAccess } from '@/lib/auth-checks';
import { PLAN_LIMITS } from '@/lib/plans';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const jobIdSchema = z.string().uuid('Invalid job ID');

const createJobSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title too long'),
    location: z.string().min(2, 'Location must be at least 2 characters').max(100, 'Location too long'),
    job_type: z.enum(['full-time', 'part-time', 'contract', 'remote', 'internship'], {
        errorMap: () => ({ message: 'Invalid job type' })
    }),
    description: z.string().min(50, 'Description must be at least 50 characters').max(10000, 'Description too long'),
    salary_min: z.number().int().positive().optional().nullable(),
    salary_max: z.number().int().positive().optional().nullable(),
    skills: z.array(z.string().max(50)).max(20, 'Maximum 20 skills allowed'),
});

const updateJobSchema = createJobSchema.partial().extend({
    jobId: jobIdSchema,
});

const jobStatusSchema = z.enum(['active', 'closed', 'draft']);

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function parseFormDataToJob(formData: FormData) {
    const title = formData.get('title') as string;
    const location = formData.get('location') as string;
    const job_type = formData.get('job_type') as string;
    const description = formData.get('description') as string;
    const salaryMinRaw = formData.get('salary_min') as string;
    const salaryMaxRaw = formData.get('salary_max') as string;
    const skillsRaw = formData.get('skills') as string;

    return {
        title,
        location,
        job_type,
        description,
        salary_min: salaryMinRaw ? parseInt(salaryMinRaw, 10) : null,
        salary_max: salaryMaxRaw ? parseInt(salaryMaxRaw, 10) : null,
        skills: skillsRaw ? skillsRaw.split(',').map(s => s.trim()).filter(Boolean) : [],
    };
}

// =============================================================================
// JOB ACTIONS
// =============================================================================

export async function createJob(prevState: any, formData: FormData) {
    // SECURITY: Require tenant access (recruiter, admin, hr_admin roles)
    const { user, profile } = await requireTenantAccess();

    if (!profile.tenant_id) {
        return { error: 'No tenant found for this recruiter.' };
    }

    // Parse and validate form data
    const rawData = parseFormDataToJob(formData);
    const validated = createJobSchema.safeParse(rawData);

    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Check Plan Limits
    const { data: tenant } = await supabase
        .from('tenants')
        .select('config')
        .eq('id', profile.tenant_id)
        .single();

    const tenantConfig = tenant?.config as { plan?: string } | null;
    const plan = tenantConfig?.plan || 'Free';
    const limits = PLAN_LIMITS.recruiter[plan as keyof typeof PLAN_LIMITS.recruiter] || PLAN_LIMITS.recruiter.Free;
    const jobLimit = limits.job_postings;

    // Count active jobs
    if (jobLimit !== -1) {
        const { count } = await supabase
            .from('jobs')
            .select('*', { count: 'exact', head: true })
            .eq('tenant_id', profile.tenant_id)
            .eq('status', 'active');

        if ((count || 0) >= jobLimit) {
            return { error: 'Job posting limit reached. Please upgrade your plan.' };
        }
    }

    const { error } = await supabase
        .from('jobs')
        .insert({
            recruiter_id: user.id,
            tenant_id: profile.tenant_id, // SECURITY: Always use profile's tenant_id
            title: validated.data.title,
            location: validated.data.location,
            job_type: validated.data.job_type,
            description: validated.data.description,
            salary_min: validated.data.salary_min,
            salary_max: validated.data.salary_max,
            skills: validated.data.skills,
            status: 'active',
        });

    if (error) {
        console.error('Create Job Error:', error);
        return { error: 'Failed to create job' };
    }

    revalidatePath('/dashboard/recruiter/jobs');
    redirect('/dashboard/recruiter/jobs');
}

export async function updateJobStatus(jobId: string, status: 'active' | 'closed' | 'draft') {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    // Validate inputs
    const validatedId = jobIdSchema.safeParse(jobId);
    const validatedStatus = jobStatusSchema.safeParse(status);

    if (!validatedId.success) {
        return { error: 'Invalid job ID' };
    }
    if (!validatedStatus.success) {
        return { error: 'Invalid status' };
    }

    const supabase = await createClient();

    // SECURITY: Verify job belongs to user's tenant
    const { data: job } = await supabase
        .from('jobs')
        .select('tenant_id')
        .eq('id', jobId)
        .single();

    if (!job || job.tenant_id !== profile.tenant_id) {
        return { error: 'Job not found or access denied' };
    }

    const { error } = await supabase
        .from('jobs')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', jobId)
        .eq('tenant_id', profile.tenant_id); // Double-check tenant ownership

    if (error) {
        return { error: 'Failed to update job status' };
    }

    revalidatePath('/dashboard/recruiter/jobs');
    return { success: true };
}

export async function updateJob(prevState: any, formData: FormData) {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    const jobId = formData.get('jobId') as string;

    // Validate job ID first
    const validatedId = jobIdSchema.safeParse(jobId);
    if (!validatedId.success) {
        return { error: 'Invalid job ID' };
    }

    // Parse and validate form data
    const rawData = {
        ...parseFormDataToJob(formData),
        jobId,
    };
    const validated = updateJobSchema.safeParse(rawData);

    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // SECURITY: Verify job belongs to user's tenant
    const { data: existingJob } = await supabase
        .from('jobs')
        .select('tenant_id, recruiter_id')
        .eq('id', jobId)
        .single();

    if (!existingJob || existingJob.tenant_id !== profile.tenant_id) {
        return { error: 'Job not found or access denied' };
    }

    const { error } = await supabase
        .from('jobs')
        .update({
            title: validated.data.title,
            location: validated.data.location,
            job_type: validated.data.job_type,
            description: validated.data.description,
            salary_min: validated.data.salary_min,
            salary_max: validated.data.salary_max,
            skills: validated.data.skills,
            updated_at: new Date().toISOString(),
        })
        .eq('id', jobId)
        .eq('tenant_id', profile.tenant_id); // SECURITY: Ensure tenant ownership

    if (error) {
        console.error('Update Job Error:', error);
        return { error: 'Failed to update job' };
    }

    revalidatePath('/dashboard/recruiter/jobs');
    revalidatePath(`/dashboard/recruiter/jobs/${jobId}`);
    redirect('/dashboard/recruiter/jobs');
}

export async function deleteJob(jobId: string) {
    // SECURITY: Require tenant access
    const { profile } = await requireTenantAccess();

    // Validate input
    const validatedId = jobIdSchema.safeParse(jobId);
    if (!validatedId.success) {
        return { error: 'Invalid job ID' };
    }

    const supabase = await createClient();

    // SECURITY: Verify job belongs to user's tenant before deletion
    const { data: job } = await supabase
        .from('jobs')
        .select('tenant_id')
        .eq('id', jobId)
        .single();

    if (!job || job.tenant_id !== profile.tenant_id) {
        return { error: 'Job not found or access denied' };
    }

    // Soft delete by setting status to closed, or hard delete based on business rules
    const { error } = await supabase
        .from('jobs')
        .update({ status: 'closed', updated_at: new Date().toISOString() })
        .eq('id', jobId)
        .eq('tenant_id', profile.tenant_id);

    if (error) {
        console.error('Delete Job Error:', error);
        return { error: 'Failed to delete job' };
    }

    revalidatePath('/dashboard/recruiter/jobs');
    return { success: true };
}

export async function getJobApplications(jobId: string) {
    // SECURITY: Require tenant access
    const { profile } = await requireTenantAccess();

    // Validate input
    const validatedId = jobIdSchema.safeParse(jobId);
    if (!validatedId.success) {
        return { applications: [], error: 'Invalid job ID' };
    }

    const supabase = await createClient();

    // SECURITY: Verify job belongs to user's tenant
    const { data: job } = await supabase
        .from('jobs')
        .select('tenant_id')
        .eq('id', jobId)
        .single();

    if (!job || job.tenant_id !== profile.tenant_id) {
        return { applications: [], error: 'Job not found or access denied' };
    }

    const { data, error } = await supabase
        .from('applications')
        .select(`
            *,
            candidate:profiles!candidate_id(id, full_name, email, avatar_url, skills, experience_years)
        `)
        .eq('job_id', jobId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching applications:', error);
        return { applications: [], error: error.message };
    }

    return { applications: data || [] };
}
