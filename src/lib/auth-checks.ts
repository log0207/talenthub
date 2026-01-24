import { createClient } from './supabase/server';
import { redirect } from 'next/navigation';

export type UserRole = 'system' | 'admin' | 'hr_admin' | 'recruiter' | 'client' | 'candidate';

export interface AuthContext {
    user: any;
    profile: {
        id: string;
        email: string;
        role: UserRole;
        tenant_id: string | null;
        full_name: string | null;
        subscription_plan?: string;
        subscription_status?: string;
    };
}

/**
 * 1. Validates Session
 * 2. Fetches Profile from DB (Strict Source of Truth)
 * 3. Returns Context or Throws
 */
export async function requireUser(): Promise<AuthContext> {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Unauthorized: No active session');
    }

    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    if (profileError || !profile) {
        throw new Error('Unauthorized: Profile not found');
    }

    return { user, profile };
}

/**
 * Enforces that user belongs to the specified tenant (via ID or derived from profile).
 * For "Tenant Staff" roles: admin, hr_admin, recruiter.
 */
export async function requireTenantAccess(requiredTenantId?: string): Promise<AuthContext> {
    const context = await requireUser();
    const { profile } = context;

    // specific check if tenantId provided
    if (requiredTenantId && profile.tenant_id !== requiredTenantId) {
        // Allow System Admin to bypass?
        if (profile.role === 'system') return context;
        throw new Error('Forbidden: Tenant Mismatch');
    }

    const allowedRoles: UserRole[] = ['admin', 'hr_admin', 'recruiter'];
    if (!allowedRoles.includes(profile.role) && profile.role !== 'system') {
        throw new Error(`Forbidden: Insufficient Role (${profile.role})`);
    }

    // STRICT: Tenant Staff MUST have a tenant_id
    if (allowedRoles.includes(profile.role) && !profile.tenant_id) {
        throw new Error('Forbidden: Tenant Staff profile missing tenant_id');
    }

    return context;
}

/**
 * Enforces Candidate Role
 */
export async function requireCandidate(): Promise<AuthContext> {
    const context = await requireUser();
    if (context.profile.role !== 'candidate') {
        throw new Error('Forbidden: Must be a candidate');
    }
    return context;
}

/**
 * Enforces System Admin
 */
export async function requireSystemAdmin(): Promise<AuthContext> {
    const context = await requireUser();
    if (context.profile.role !== 'system') {
        throw new Error('Forbidden: Must be System Admin');
    }
    return context;
}
