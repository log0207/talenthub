'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireTenantAccess } from '@/lib/auth-checks';
import { createPlacementSchema, respondRecommendationSchema } from '@/lib/utils/validation';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const placementIdSchema = z.string().uuid('Invalid placement ID');
const recommendationIdSchema = z.string().uuid('Invalid recommendation ID');

const placementStatusSchema = z.enum([
    'active',
    'completed',
    'cancelled',
    'on_hold'
]);

// RECOMMENDATIONS (Tenant perspective)
// =============================================================================

export async function getTenantRecommendations() {
    // SECURITY: Require tenant access
    const { profile } = await requireTenantAccess();

    if (!profile.tenant_id) {
        return { recommendations: [], error: 'No tenant associated' };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('recommendations')
        .select(`
            *,
            candidate:profiles!recommendations_candidate_id_fkey(id, full_name, email, skills, avatar_url),
            job:jobs(id, title, location, salary_min, salary_max),
            skill_match:skill_matches(match_score, matched_skills),
            recommended_by_user:profiles!recommendations_recommended_by_fkey(id, full_name)
        `)
        .eq('tenant_id', profile.tenant_id) // SECURITY: Filter by tenant
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching recommendations:', error);
        return { recommendations: [], error: error.message };
    }

    return { recommendations: data || [], tenantId: profile.tenant_id };
}

export async function respondToRecommendation(recommendationId: string, response: 'accepted' | 'declined') {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    // Validate inputs
    const validated = respondRecommendationSchema.safeParse({ recommendationId, response });
    if (!validated.success) {
        return { success: false, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // SECURITY: Verify recommendation belongs to user's tenant
    const { data: recommendation } = await supabase
        .from('recommendations')
        .select('tenant_id, skill_match_id')
        .eq('id', recommendationId)
        .single();

    if (!recommendation) {
        return { success: false, error: 'Recommendation not found' };
    }

    if (recommendation.tenant_id !== profile.tenant_id) {
        return { success: false, error: 'Access denied' };
    }

    const { error } = await supabase
        .from('recommendations')
        .update({
            status: response,
            responded_at: new Date().toISOString(),
            responded_by: user.id,
            updated_at: new Date().toISOString(),
        })
        .eq('id', recommendationId)
        .eq('tenant_id', profile.tenant_id); // SECURITY: Ensure tenant ownership

    if (error) {
        console.error('Error responding to recommendation:', error);
        return { success: false, error: error.message };
    }

    // If accepted, update the skill match status too
    if (response === 'accepted' && recommendation.skill_match_id) {
        await supabase
            .from('skill_matches')
            .update({ status: 'accepted' })
            .eq('id', recommendation.skill_match_id);
    }

    revalidatePath('/dashboard/recruiter/requests');
    return { success: true };
}

// =============================================================================
// PLACEMENTS
// =============================================================================

export async function getTenantPlacements() {
    // SECURITY: Require tenant access
    const { profile } = await requireTenantAccess();

    if (!profile.tenant_id) {
        return { placements: [], error: 'No tenant associated' };
    }

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('placements')
        .select(`
            *,
            candidate:profiles!placements_candidate_id_fkey(id, full_name, email, avatar_url),
            job:jobs(id, title, location),
            placed_by_user:profiles!placements_placed_by_fkey(id, full_name)
        `)
        .eq('tenant_id', profile.tenant_id) // SECURITY: Filter by tenant
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching placements:', error);
        return { placements: [], error: error.message };
    }

    return { placements: data || [], tenantId: profile.tenant_id };
}

export async function createPlacement(data: {
    job_id: string;
    candidate_id: string;
    application_id?: string;
    skill_match_id?: string;
    start_date?: string;
    salary_offered?: number;
    placement_fee?: number;
    notes?: string;
}) {
    // SECURITY: Require tenant access
    const { user, profile } = await requireTenantAccess();

    if (!profile.tenant_id) {
        return { success: false, error: 'No tenant associated' };
    }

    // Validate input
    const validated = createPlacementSchema.safeParse(data);
    if (!validated.success) {
        return { success: false, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // SECURITY: Verify job belongs to user's tenant
    const { data: job } = await supabase
        .from('jobs')
        .select('tenant_id')
        .eq('id', data.job_id)
        .single();

    if (!job || job.tenant_id !== profile.tenant_id) {
        return { success: false, error: 'Job not found or access denied' };
    }

    const { error } = await supabase
        .from('placements')
        .insert({
            ...validated.data,
            tenant_id: profile.tenant_id, // SECURITY: Always use profile's tenant_id
            placed_by: user.id,
            status: 'active',
        });

    if (error) {
        console.error('Error creating placement:', error);
        return { success: false, error: error.message };
    }

    // Update skill match if provided
    if (data.skill_match_id) {
        await supabase
            .from('skill_matches')
            .update({ status: 'hired' })
            .eq('id', data.skill_match_id);
    }

    // Update application status if provided
    if (data.application_id) {
        await supabase
            .from('applications')
            .update({ status: 'offered' })
            .eq('id', data.application_id);
    }

    revalidatePath('/dashboard/recruiter/placements');
    return { success: true };
}

export async function updatePlacementStatus(placementId: string, status: string) {
    // SECURITY: Require tenant access
    const { profile } = await requireTenantAccess();

    // Validate inputs
    const validatedId = placementIdSchema.safeParse(placementId);
    const validatedStatus = placementStatusSchema.safeParse(status);

    if (!validatedId.success) {
        return { success: false, error: 'Invalid placement ID' };
    }
    if (!validatedStatus.success) {
        return { success: false, error: 'Invalid status. Allowed: active, completed, cancelled, on_hold' };
    }

    const supabase = await createClient();

    // SECURITY: Verify placement belongs to user's tenant
    const { data: placement } = await supabase
        .from('placements')
        .select('tenant_id')
        .eq('id', placementId)
        .single();

    if (!placement) {
        return { success: false, error: 'Placement not found' };
    }

    if (placement.tenant_id !== profile.tenant_id) {
        return { success: false, error: 'Access denied' };
    }

    const { error } = await supabase
        .from('placements')
        .update({
            status: validatedStatus.data,
            updated_at: new Date().toISOString(),
        })
        .eq('id', placementId)
        .eq('tenant_id', profile.tenant_id); // SECURITY: Ensure tenant ownership

    if (error) {
        console.error('Error updating placement:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/recruiter/placements');
    return { success: true };
}

export async function deletePlacement(placementId: string) {
    // SECURITY: Require tenant access
    const { profile } = await requireTenantAccess();

    // Validate input
    const validatedId = placementIdSchema.safeParse(placementId);
    if (!validatedId.success) {
        return { success: false, error: 'Invalid placement ID' };
    }

    const supabase = await createClient();

    // SECURITY: Verify placement belongs to user's tenant
    const { data: placement } = await supabase
        .from('placements')
        .select('tenant_id')
        .eq('id', placementId)
        .single();

    if (!placement || placement.tenant_id !== profile.tenant_id) {
        return { success: false, error: 'Placement not found or access denied' };
    }

    // Soft delete by setting status to cancelled
    const { error } = await supabase
        .from('placements')
        .update({ 
            status: 'cancelled',
            updated_at: new Date().toISOString()
        })
        .eq('id', placementId)
        .eq('tenant_id', profile.tenant_id);

    if (error) {
        console.error('Error deleting placement:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/recruiter/placements');
    return { success: true };
}

// =============================================================================
// STATS
// =============================================================================

export async function getRecruiterStats() {
    // SECURITY: Require tenant access
    const { profile } = await requireTenantAccess();

    if (!profile.tenant_id) {
        return null;
    }

    const supabase = await createClient();

    const [
        { count: totalJobs },
        { count: activeJobs },
        { count: totalApplications },
        { count: pendingRecommendations },
        { count: acceptedCandidates },
        { count: totalPlacements },
    ] = await Promise.all([
        supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id),
        supabase.from('jobs').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id).eq('status', 'active'),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id),
        supabase.from('recommendations').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id).eq('status', 'pending'),
        supabase.from('recommendations').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id).eq('status', 'accepted'),
        supabase.from('placements').select('*', { count: 'exact', head: true }).eq('tenant_id', profile.tenant_id),
    ]);

    return {
        totalJobs: totalJobs || 0,
        activeJobs: activeJobs || 0,
        totalApplications: totalApplications || 0,
        pendingRecommendations: pendingRecommendations || 0,
        acceptedCandidates: acceptedCandidates || 0,
        totalPlacements: totalPlacements || 0,
    };
}
