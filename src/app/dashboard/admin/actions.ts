'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { requireSystemAdmin } from '@/lib/auth-checks';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const userIdSchema = z.string().uuid('Invalid user ID');
const roleSchema = z.enum(['system', 'admin', 'hr_admin', 'recruiter', 'client', 'candidate']);
const paymentStatusSchema = z.enum(['pending', 'completed', 'failed', 'refunded']);
const paymentTypeSchema = z.enum(['subscription', 'placement_fee', 'service', 'other']);

const getUsersFilterSchema = z.object({
    role: z.string().optional(),
    verification_status: z.string().optional(),
    search: z.string().max(100).optional(),
    page: z.number().int().positive().optional(),
    limit: z.number().int().min(1).max(10000).optional(),
}).optional();

const createPaymentRecordSchema = z.object({
    tenant_id: z.string().uuid().optional(),
    payer_id: z.string().uuid('Invalid payer ID'),
    payee_id: z.string().uuid().optional(),
    amount: z.number().positive('Amount must be positive'),
    payment_type: paymentTypeSchema,
    description: z.string().max(500).optional(),
});

const addPlatformHRSchema = z.object({
    email: z.string().email('Invalid email'),
    fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
});

// =============================================================================
// USER MANAGEMENT
// =============================================================================

export async function getUsers(filters?: {
    role?: string;
    verification_status?: string;
    search?: string;
    page?: number;
    limit?: number;
}) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    const validated = getUsersFilterSchema.safeParse(filters);
    if (!validated.success) {
        return { users: [], total: 0, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const offset = (page - 1) * limit;

    let query = supabase
        .from('profiles')
        .select('*, tenant:tenants(name, slug)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

    if (filters?.role) {
        query = query.eq('role', filters.role);
    }
    if (filters?.verification_status) {
        query = query.eq('verification_status', filters.verification_status);
    }
    if (filters?.search) {
        // SECURITY: Sanitize search input to prevent injection
        const sanitizedSearch = filters.search.replace(/[%_]/g, '');
        query = query.or(`full_name.ilike.%${sanitizedSearch}%,email.ilike.%${sanitizedSearch}%`);
    }

    const { data, error, count } = await query;

    if (error) {
        console.error('Error fetching users:', error);
        return { users: [], total: 0, error: error.message };
    }

    return { users: data || [], total: count || 0 };
}

export async function updateUserStatus(userId: string, isActive: boolean) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate input
    const validatedId = userIdSchema.safeParse(userId);
    if (!validatedId.success) {
        return { success: false, error: 'Invalid user ID' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('profiles')
        .update({ is_active: isActive, updated_at: new Date().toISOString() })
        .eq('id', userId);

    if (error) {
        console.error('Error updating user status:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/admin/users');
    return { success: true };
}

export async function updateUserRole(userId: string, role: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate inputs
    const validatedId = userIdSchema.safeParse(userId);
    const validatedRole = roleSchema.safeParse(role);

    if (!validatedId.success) {
        return { success: false, error: 'Invalid user ID' };
    }
    if (!validatedRole.success) {
        return { success: false, error: 'Invalid role' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('profiles')
        .update({ role, updated_at: new Date().toISOString() })
        .eq('id', userId);

    if (error) {
        console.error('Error updating user role:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/admin/users');
    revalidatePath('/dashboard/admin/roles');
    return { success: true };
}

export async function deleteUser(userId: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate input
    const validatedId = userIdSchema.safeParse(userId);
    if (!validatedId.success) {
        return { success: false, error: 'Invalid user ID' };
    }

    const supabase = await createClient();

    // Note: This deactivates the user rather than hard delete
    const { error } = await supabase
        .from('profiles')
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq('id', userId);

    if (error) {
        console.error('Error deleting user:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/admin/users');
    return { success: true };
}

// =============================================================================
// PLATFORM HR STAFF MANAGEMENT
// =============================================================================

export async function getPlatformHRStaff() {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    const supabase = await createClient();

    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('role', ['hr_admin', 'admin', 'system'])
        .is('tenant_id', null)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching HR staff:', error);
        return { staff: [], error: error.message };
    }

    return { staff: data || [] };
}

export async function addPlatformHR(email: string, fullName: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate inputs
    const validated = addPlatformHRSchema.safeParse({ email, fullName });
    if (!validated.success) {
        return { success: false, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    // Check if user exists
    const { data: existingUser } = await supabase
        .from('profiles')
        .select('id, role')
        .eq('email', email)
        .single();

    if (existingUser) {
        // Update existing user to hr_admin
        const { error } = await supabase
            .from('profiles')
            .update({ role: 'hr_admin', updated_at: new Date().toISOString() })
            .eq('id', existingUser.id);

        if (error) {
            return { success: false, error: error.message };
        }
    } else {
        return { success: false, error: 'User must register first before being promoted to HR' };
    }

    revalidatePath('/dashboard/admin/staff');
    return { success: true };
}

export async function removePlatformHR(userId: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate input
    const validatedId = userIdSchema.safeParse(userId);
    if (!validatedId.success) {
        return { success: false, error: 'Invalid user ID' };
    }

    const supabase = await createClient();

    // Demote to candidate role
    const { error } = await supabase
        .from('profiles')
        .update({ role: 'candidate', updated_at: new Date().toISOString() })
        .eq('id', userId);

    if (error) {
        console.error('Error removing HR staff:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/admin/staff');
    return { success: true };
}

// =============================================================================
// PAYMENT RECORDS
// =============================================================================

export async function getPaymentRecords(filters?: {
    status?: string;
    payment_type?: string;
    tenant_id?: string;
    from_date?: string;
    to_date?: string;
    page?: number;
    limit?: number;
}) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    const supabase = await createClient();
    const page = filters?.page || 1;
    const limit = Math.min(filters?.limit || 20, 100); // Cap at 100
    const offset = (page - 1) * limit;

    let query = supabase
        .from('payment_records')
        .select(`
            *,
            payer:profiles!payment_records_payer_id_fkey(id, full_name, email),
            payee:profiles!payment_records_payee_id_fkey(id, full_name, email),
            tenant:tenants(id, name)
        `, { count: 'exact' })
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

    if (filters?.status) {
        query = query.eq('status', filters.status);
    }
    if (filters?.payment_type) {
        query = query.eq('payment_type', filters.payment_type);
    }
    if (filters?.tenant_id) {
        // Validate tenant_id if provided
        const validTenantId = z.string().uuid().safeParse(filters.tenant_id);
        if (validTenantId.success) {
            query = query.eq('tenant_id', filters.tenant_id);
        }
    }
    if (filters?.from_date) {
        query = query.gte('created_at', filters.from_date);
    }
    if (filters?.to_date) {
        query = query.lte('created_at', filters.to_date);
    }

    const { data, error, count } = await query;

    if (error) {
        console.error('Error fetching payments:', error);
        return { payments: [], total: 0, error: error.message };
    }

    return { payments: data || [], total: count || 0 };
}

export async function createPaymentRecord(data: {
    tenant_id?: string;
    payer_id: string;
    payee_id?: string;
    amount: number;
    payment_type: string;
    description?: string;
}) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate input
    const validated = createPaymentRecordSchema.safeParse(data);
    if (!validated.success) {
        return { success: false, error: validated.error.errors[0].message };
    }

    const supabase = await createClient();

    const { data: payment, error } = await supabase
        .from('payment_records')
        .insert({
            ...validated.data,
            status: 'pending',
        })
        .select()
        .single();

    if (error) {
        console.error('Error creating payment:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/admin/payments');
    return { success: true, payment };
}

export async function updatePaymentStatus(paymentId: string, status: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    // Validate inputs
    const validatedId = z.string().uuid().safeParse(paymentId);
    const validatedStatus = paymentStatusSchema.safeParse(status);

    if (!validatedId.success) {
        return { success: false, error: 'Invalid payment ID' };
    }
    if (!validatedStatus.success) {
        return { success: false, error: 'Invalid status' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('payment_records')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', paymentId);

    if (error) {
        console.error('Error updating payment status:', error);
        return { success: false, error: error.message };
    }

    revalidatePath('/dashboard/admin/payments');
    return { success: true };
}

// =============================================================================
// TENANT MANAGEMENT
// =============================================================================

export async function getTenantHRs(tenantId?: string) {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    const supabase = await createClient();

    let query = supabase
        .from('profiles')
        .select('*, tenant:tenants(id, name, slug, status)')
        .in('role', ['admin', 'hr_admin', 'recruiter'])
        .not('tenant_id', 'is', null)
        .order('created_at', { ascending: false });

    if (tenantId) {
        // Validate tenantId
        const validatedId = z.string().uuid().safeParse(tenantId);
        if (validatedId.success) {
            query = query.eq('tenant_id', tenantId);
        }
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching tenant HRs:', error);
        return { hrs: [], error: error.message };
    }

    return { hrs: data || [] };
}

// =============================================================================
// STATS
// =============================================================================

export async function getAdminStats() {
    // SECURITY: Require system admin role
    await requireSystemAdmin();

    const supabase = await createClient();

    const [
        { count: totalUsers },
        { count: totalCandidates },
        { count: totalRecruiters },
        { count: totalHRs },
        { count: pendingVerifications },
        { count: totalTenants },
        { count: totalJobs },
        { count: totalApplications },
        { count: totalPlacements },
    ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'candidate'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'recruiter'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'hr_admin'),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'pending'),
        supabase.from('tenants').select('*', { count: 'exact', head: true }),
        supabase.from('jobs').select('*', { count: 'exact', head: true }),
        supabase.from('applications').select('*', { count: 'exact', head: true }),
        supabase.from('placements').select('*', { count: 'exact', head: true }),
    ]);

    // Get total revenue
    const { data: revenueData } = await supabase
        .from('payment_records')
        .select('amount')
        .eq('status', 'completed');

    const totalRevenue = revenueData?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;

    return {
        totalUsers: totalUsers || 0,
        totalCandidates: totalCandidates || 0,
        totalRecruiters: totalRecruiters || 0,
        totalHRs: totalHRs || 0,
        pendingVerifications: pendingVerifications || 0,
        totalTenants: totalTenants || 0,
        totalJobs: totalJobs || 0,
        totalApplications: totalApplications || 0,
        totalPlacements: totalPlacements || 0,
        totalRevenue,
    };
}
