'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth-checks';
import { verifyCandidateSchema } from '@/lib/utils/validation';
import { sendVerificationApprovedEmail, sendVerificationRejectedEmail } from '@/lib/email';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const uuidSchema = z.string().uuid();
const matchIdSchema = z.string().uuid('Invalid match ID');
const recommendationIdSchema = z.string().uuid('Invalid recommendation ID');

const saveSkillMatchSchema = z.object({
    candidate_id: z.string().uuid(),
    job_id: z.string().uuid(),
    match_score: z.number().min(0).max(100),
    matched_skills: z.array(z.string()),
    missing_skills: z.array(z.string()),
    notes: z.string().max(1000).optional(),
});

const createRecommendationSchema = z.object({
    candidate_id: z.string().uuid(),
    job_id: z.string().uuid().optional(),
    tenant_id: z.string().uuid().optional(),
    skill_match_id: z.string().uuid().optional(),
    recommendation_type: z.enum(['job_match', 'general', 'urgent', 'featured']),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    notes: z.string().max(2000).optional(),
});

const matchStatusSchema = z.enum(['pending', 'reviewed', 'accepted', 'rejected', 'hired']);
const recommendationStatusSchema = z.enum(['pending', 'accepted', 'declined', 'expired']);

// =============================================================================
// HELPER: Check if user has HR permissions
// =============================================================================

async function requireHRAccess() {
    const { user, profile } = await requireUser();
    
    // Only HR staff (platform-level or system) can perform HR actions
    const hrRoles = ['hr_admin', 'admin', 'system'];
    if (!hrRoles.includes(profile.role)) {
        throw new Error('Forbidden: HR access required');
    }
    
    return { user, profile };
}

// =============================================================================
// CANDIDATE VERIFICATION
// =============================================================================

export async function getPendingVerifications() {
    // SECURITY: Require HR access
    await requireHRAccess();

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'candidate')
        .eq('verification_status', 'pending')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching pending verifications:', error);
        return { candidates: [], error: error.message };
    }

    return { candidates: data || [] };
}

export async function verifyCandidate(candidateId: string, action: 'approve' | 'reject', notes?: string) {
    // SECURITY: Require HR access
    const { user } = await requireHRAccess();

    // Validate Input
    const payload = { candidateId, action, notes };
    const validated = verifyCandidateSchema.safeParse(payload);
    if (!validated.success) {
        return { success: false, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Verify the candidate exists and is actually pending
    const { data: candidate } = await supabase
        .from('profiles')
        .select('id, email, full_name, verification_status')
        .eq('id', candidateId)
        .eq('role', 'candidate')
        .single();

    if (!candidate) {
        return { success: false, error: 'Candidate not found' };
    }

    if (candidate.verification_status !== 'pending') {
        return { success: false, error: 'Candidate is not pending verification' };
    }

    const status = action === 'approve' ? 'verified' : 'rejected';

    const { error } = await supabase
        .from('profiles')
        .update({
            verification_status: status,
            verification_notes: notes,
            verified_by: user.id,
            verified_at: new Date().toISOString(),
            is_active: action === 'approve',
            updated_at: new Date().toISOString(),
        })
        .eq('id', candidateId);

    if (error) {
        console.error('Error verifying candidate:', error);
        return { success: false, error: error.message };
    }

    // Send Email Notification
    try {
        if (action === 'approve') {
            await sendVerificationApprovedEmail(candidate.email, candidate.full_name || 'Candidate');
        } else {
            await sendVerificationRejectedEmail(candidate.email, candidate.full_name || 'Candidate', notes || 'No reason provided');
        }
    } catch (e) {
        console.error('Failed to send verification email:', e);
        // Don't fail the action if email fails
    }

    revalidatePath('/dashboard/hr/candidates');
    revalidatePath('/dashboard/admin/verifications');
    return { success: true };
}

// =============================================================================
// SKILL MATCHING
// =============================================================================

export async function findSkillMatches(jobId?: string) {
    // SECURITY: Require HR access
    await requireHRAccess();

    const supabase = await createClient();

    // Validate jobId if provided
    if (jobId) {
        const validatedId = uuidSchema.safeParse(jobId);
        if (!validatedId.success) {
            return { matches: [], error: 'Invalid job ID' };
        }
    }

    // Get all active jobs
    const jobsQuery = supabase
        .from('jobs')
        .select('*')
        .eq('status', 'active');

    if (jobId) {
        jobsQuery.eq('id', jobId);
    }

    const { data: jobs, error: jobsError } = await jobsQuery;
    if (jobsError) {
        return { matches: [], error: jobsError.message };
    }

    // Get all verified candidates with skills
    let candidateQuery = supabase
        .from('profiles')
        .select('*')
        .eq('role', 'candidate')
        .eq('verification_status', 'verified')
        .not('skills', 'is', null);

    // OPTIMIZATION: If jobId is provided, only fetch candidates that overlap with job skills
    if (jobId) {
        const { data: specificJob } = await supabase.from('jobs').select('skills').eq('id', jobId).single();
        if (specificJob?.skills && specificJob.skills.length > 0) {
            candidateQuery = candidateQuery.overlaps('skills', specificJob.skills);
        }
    }

    const { data: candidates, error: candidatesError } = await candidateQuery;

    if (candidatesError) {
        return { matches: [], error: candidatesError.message };
    }

    // Calculate matches
    const matches: Array<{
        candidate_id: string;
        job_id: string;
        match_score: number;
        matched_skills: string[];
        missing_skills: string[];
        candidate: any;
        job: any;
    }> = [];

    const jobsToProcess = jobId ? jobs?.filter(j => j.id === jobId) : jobs;

    for (const job of jobsToProcess || []) {
        const jobSkills = (job.skills || []).map((s: string) => s.toLowerCase());
        if (jobSkills.length === 0) continue;

        for (const candidate of candidates || []) {
            const candidateSkills = (candidate.skills || []).map((s: string) => s.toLowerCase());

            const matchedSkills = jobSkills.filter((skill: string) => candidateSkills.includes(skill));
            const missingSkills = jobSkills.filter((skill: string) => !candidateSkills.includes(skill));

            const matchScore = Math.round((matchedSkills.length / jobSkills.length) * 100);

            if (matchScore >= 30) { // Only include matches with 30%+ score
                matches.push({
                    candidate_id: candidate.id,
                    job_id: job.id,
                    match_score: matchScore,
                    matched_skills: matchedSkills,
                    missing_skills: missingSkills,
                    candidate,
                    job,
                });
            }
        }
    }

    // Sort by match score descending and limit
    matches.sort((a, b) => b.match_score - a.match_score);
    const limitedMatches = matches.slice(0, 50);

    return { matches: limitedMatches };
}

export async function saveSkillMatch(data: {
    candidate_id: string;
    job_id: string;
    match_score: number;
    matched_skills: string[];
    missing_skills: string[];
    notes?: string;
}) {
    // SECURITY: Require HR access
    const { user } = await requireHRAccess();

    // Validate input
    const validated = saveSkillMatchSchema.safeParse(data);
    if (!validated.success) {
        return { success: false, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Get job's tenant_id
    const { data: job } = await supabase
        .from('jobs')
        .select('tenant_id')
        .eq('id', data.job_id)
        .single();

    if (!job) {
        return { success: false, error: 'Job not found' };
    }

    const { error } = await supabase
        .from('skill_matches')
        .upsert({
            ...validated.data,
            recommended_by: user.id,
            recommended_to_tenant: job.tenant_id,
            status: 'pending',
            updated_at: new Date().toISOString(),
        }, {
            onConflict: 'candidate_id,job_id',
        });

    if (error) {
        console.error('Error saving skill match:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/hr/skill-matching');
    return { success: true };
}

export async function getSkillMatches(filters?: {
    status?: string;
    tenant_id?: string;
}) {
    // SECURITY: Require HR access
    await requireHRAccess();

    const supabase = await createClient();

    let query = supabase
        .from('skill_matches')
        .select(`
            *,
            candidate:profiles!skill_matches_candidate_id_fkey(id, full_name, email, skills, avatar_url),
            job:jobs!skill_matches_job_id_fkey(id, title, location, salary_min, salary_max, tenant_id),
            recommended_by_user:profiles!skill_matches_recommended_by_fkey(id, full_name)
        `)
        .order('match_score', { ascending: false });

    if (filters?.status) {
        const validatedStatus = matchStatusSchema.safeParse(filters.status);
        if (validatedStatus.success) {
            query = query.eq('status', filters.status);
        }
    }
    if (filters?.tenant_id) {
        const validatedId = uuidSchema.safeParse(filters.tenant_id);
        if (validatedId.success) {
            query = query.eq('recommended_to_tenant', filters.tenant_id);
        }
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching skill matches:', error);
        return { matches: [], error: error.message };
    }

    return { matches: data || [] };
}

export async function updateMatchStatus(matchId: string, status: string) {
    // SECURITY: Require HR access
    await requireHRAccess();

    // Validate inputs
    const validatedId = matchIdSchema.safeParse(matchId);
    const validatedStatus = matchStatusSchema.safeParse(status);

    if (!validatedId.success) {
        return { success: false, error: 'Invalid match ID' };
    }
    if (!validatedStatus.success) {
        return { success: false, error: 'Invalid status' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('skill_matches')
        .update({
            status: validatedStatus.data,
            reviewed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
        })
        .eq('id', matchId);

    if (error) {
        console.error('Error updating match status:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/hr/skill-matching');
    return { success: true };
}

// =============================================================================
// RECOMMENDATIONS
// =============================================================================

export async function createRecommendation(data: {
    candidate_id: string;
    job_id?: string;
    tenant_id?: string;
    skill_match_id?: string;
    recommendation_type: string;
    priority?: string;
    notes?: string;
}) {
    // SECURITY: Require HR access
    const { user } = await requireHRAccess();

    // Validate input
    const validated = createRecommendationSchema.safeParse(data);
    if (!validated.success) {
        return { success: false, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Verify candidate exists
    const { data: candidate } = await supabase
        .from('profiles')
        .select('id')
        .eq('id', data.candidate_id)
        .eq('role', 'candidate')
        .single();

    if (!candidate) {
        return { success: false, error: 'Candidate not found' };
    }

    const { error } = await supabase
        .from('recommendations')
        .insert({
            ...validated.data,
            recommended_by: user.id,
            status: 'pending',
            expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
        });

    if (error) {
        console.error('Error creating recommendation:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/hr/skill-matching');
    revalidatePath('/dashboard/recruiter/requests');
    return { success: true };
}

export async function getRecommendations(filters?: {
    tenant_id?: string;
    status?: string;
    type?: string;
}) {
    // SECURITY: Require HR access
    await requireHRAccess();

    const supabase = await createClient();

    let query = supabase
        .from('recommendations')
        .select(`
            *,
            candidate:profiles!recommendations_candidate_id_fkey(id, full_name, email, skills, avatar_url),
            job:jobs(id, title, location),
            tenant:tenants(id, name, slug),
            recommended_by_user:profiles!recommendations_recommended_by_fkey(id, full_name)
        `)
        .order('created_at', { ascending: false });

    if (filters?.tenant_id) {
        const validatedId = uuidSchema.safeParse(filters.tenant_id);
        if (validatedId.success) {
            query = query.eq('tenant_id', filters.tenant_id);
        }
    }
    if (filters?.status) {
        const validatedStatus = recommendationStatusSchema.safeParse(filters.status);
        if (validatedStatus.success) {
            query = query.eq('status', filters.status);
        }
    }
    if (filters?.type) {
        query = query.eq('recommendation_type', filters.type);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching recommendations:', error);
        return { recommendations: [], error: error.message };
    }

    return { recommendations: data || [] };
}

export async function updateRecommendationStatus(recommendationId: string, status: string) {
    // SECURITY: Require HR access
    const { user } = await requireHRAccess();

    // Validate inputs
    const validatedId = recommendationIdSchema.safeParse(recommendationId);
    const validatedStatus = recommendationStatusSchema.safeParse(status);

    if (!validatedId.success) {
        return { success: false, error: 'Invalid recommendation ID' };
    }
    if (!validatedStatus.success) {
        return { success: false, error: 'Invalid status' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('recommendations')
        .update({
            status: validatedStatus.data,
            responded_at: new Date().toISOString(),
            responded_by: user.id,
            updated_at: new Date().toISOString(),
        })
        .eq('id', recommendationId);

    if (error) {
        console.error('Error updating recommendation:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/recruiter/requests');
    revalidatePath('/dashboard/hr/skill-matching');
    return { success: true };
}

// =============================================================================
// HR STATS
// =============================================================================

export async function getHRStats() {
    // SECURITY: Require HR access
    await requireHRAccess();

    const supabase = await createClient();

    const [
        { count: pendingVerifications },
        { count: verifiedCandidates },
        { count: totalMatches },
        { count: pendingMatches },
        { count: pendingRecommendations },
        { count: acceptedRecommendations },
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true })
            .eq('role', 'candidate').eq('verification_status', 'pending'),
        supabase.from('profiles').select('*', { count: 'exact', head: true })
            .eq('role', 'candidate').eq('verification_status', 'verified'),
        supabase.from('skill_matches').select('*', { count: 'exact', head: true }),
        supabase.from('skill_matches').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('recommendations').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('recommendations').select('*', { count: 'exact', head: true }).eq('status', 'accepted'),
    ]);

    return {
        pendingVerifications: pendingVerifications || 0,
        verifiedCandidates: verifiedCandidates || 0,
        totalMatches: totalMatches || 0,
        pendingMatches: pendingMatches || 0,
        pendingRecommendations: pendingRecommendations || 0,
        acceptedRecommendations: acceptedRecommendations || 0,
    };
}
