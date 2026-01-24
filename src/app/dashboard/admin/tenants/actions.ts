'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireSystemAdmin } from '@/lib/auth-checks';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const tenantIdSchema = z.string().uuid('Invalid tenant ID');

// =============================================================================
// TENANT MANAGEMENT ACTIONS
// =============================================================================

export async function approveTenant(tenantId: string) {
    // SECURITY: Require system admin role - critical tenant management action
    await requireSystemAdmin();

    // Validate input
    const validated = tenantIdSchema.safeParse(tenantId);
    if (!validated.success) {
        return { error: 'Invalid tenant ID' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('tenants')
        .update({ status: 'active', updated_at: new Date().toISOString() })
        .eq('id', tenantId);

    if (error) {
        console.error('Approve Tenant Error:', error);
        return { error: 'Failed to approve tenant' };
    }

    revalidatePath('/dashboard/admin/tenants');
    return { success: true };
}

export async function suspendTenant(tenantId: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate input
    const validated = tenantIdSchema.safeParse(tenantId);
    if (!validated.success) {
        return { error: 'Invalid tenant ID' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('tenants')
        .update({ status: 'suspended', updated_at: new Date().toISOString() })
        .eq('id', tenantId);

    if (error) {
        console.error('Suspend Tenant Error:', error);
        return { error: 'Failed to suspend tenant' };
    }

    revalidatePath('/dashboard/admin/tenants');
    return { success: true };
}

export async function deleteTenant(tenantId: string) {
    // SECURITY: Require system admin role - CRITICAL destructive action
    await requireSystemAdmin();

    // Validate input
    const validated = tenantIdSchema.safeParse(tenantId);
    if (!validated.success) {
        return { error: 'Invalid tenant ID' };
    }

    const supabase = await createClient();

    // First check if tenant exists and get info for audit logging
    const { data: tenant } = await supabase
        .from('tenants')
        .select('id, name, slug')
        .eq('id', tenantId)
        .single();

    if (!tenant) {
        return { error: 'Tenant not found' };
    }

    // SECURITY: Log this critical action (in production, use proper audit logging)
    console.log(`[AUDIT] Tenant deletion requested: ${tenant.name} (${tenant.slug}) - ID: ${tenantId}`);

    // Dangerous action - hard delete
    const { error } = await supabase
        .from('tenants')
        .delete()
        .eq('id', tenantId);

    if (error) {
        console.error('Delete Tenant Error:', error);
        return { error: 'Failed to delete tenant' };
    }

    revalidatePath('/dashboard/admin/tenants');
    return { success: true };
}

export async function getTenants(filters?: {
    status?: string;
    search?: string;
    page?: number;
    limit?: number;
}) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    const supabase = await createClient();
    const page = filters?.page || 1;
    const limit = Math.min(filters?.limit || 20, 100);
    const offset = (page - 1) * limit;

    let query = supabase
        .from('tenants')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

    if (filters?.status) {
        const validStatuses = ['pending', 'active', 'suspended'];
        if (validStatuses.includes(filters.status)) {
            query = query.eq('status', filters.status);
        }
    }

    if (filters?.search) {
        const sanitizedSearch = filters.search.replace(/[%_]/g, '');
        query = query.or(`name.ilike.%${sanitizedSearch}%,slug.ilike.%${sanitizedSearch}%`);
    }

    const { data, error, count } = await query;

    if (error) {
        console.error('Error fetching tenants:', error);
        return { tenants: [], total: 0, error: error.message };
    }

    return { tenants: data || [], total: count || 0 };
}

export async function updateTenantPlan(tenantId: string, plan: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate inputs
    const validatedId = tenantIdSchema.safeParse(tenantId);
    const validPlans = ['Free', 'Professional', 'Enterprise'];

    if (!validatedId.success) {
        return { error: 'Invalid tenant ID' };
    }
    if (!validPlans.includes(plan)) {
        return { error: 'Invalid plan' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('tenants')
        .update({ 
            config: { plan },
            updated_at: new Date().toISOString() 
        })
        .eq('id', tenantId);

    if (error) {
        console.error('Update Tenant Plan Error:', error);
        return { error: 'Failed to update tenant plan' };
    }

    revalidatePath('/dashboard/admin/tenants');
    return { success: true };
}
