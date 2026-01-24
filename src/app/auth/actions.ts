'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

interface ActionResult {
    error?: string;
    success?: boolean;
    users?: any[];
}

export async function login(formData: FormData): Promise<ActionResult | void> {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const supabase = await createClient();

    const { error, data } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { error: error.message };
    }

    // Role check and redirect logic
    const { data: profile } = await supabase
        .from('profiles')
        .select('role, tenant_id')
        .eq('id', data.user.id)
        .single();

    const role = profile?.role;
    const tenantId = profile?.tenant_id;

    // Agency / Tenant Users
    if (role === 'admin' || role === 'system' || role === 'recruiter' || role === 'hr_admin') {
        // If System Admin, maybe go to main admin?
        if (role === 'system') {
            redirect('/dashboard/admin');
        }

        if (tenantId) {
            // Fetch Tenant Slug
            const { data: tenant } = await supabase
                .from('tenants')
                .select('slug')
                .eq('id', tenantId)
                .single();

            if (tenant?.slug) {
                const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
                const host = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';

                // Redirect to [slug].domain/dashboard
                // Note: This causes a full page reload/navigation to the new subdomain
                redirect(`${protocol}://${tenant.slug}.${host}/dashboard`);
            }
        }
        // Fallback
        redirect('/dashboard/admin');
    }

    if (role === 'candidate') {
        redirect('/dashboard/seeker');
    }

    redirect('/dashboard/seeker');
}

export async function register(formData: FormData): Promise<ActionResult> {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const name = formData.get('name') as string;
    const role = formData.get('role') as 'candidate' | 'recruiter';

    const supabase = await createClient();

    const { error, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name,
            },
        },
    });

    if (error) {
        return { error: error.message };
    }

    if (data.user) {
        if (role !== 'candidate') {
            await supabase
                .from('profiles')
                .update({ role })
                .eq('id', data.user.id);
        }
    }

    return { success: true };
}

export async function registerTenant(formData: FormData): Promise<ActionResult> {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const name = formData.get('name') as string;
    const organizationName = formData.get('organizationName') as string;
    const slug = (formData.get('slug') as string || '').toLowerCase();

    const supabase = await createClient();

    // 1. Create Tenant
    const { data: tenant, error: tenantError } = await supabase
        .from('tenants')
        .insert({
            name: organizationName,
            slug,
            config: {},
            status: 'pending' // Enforce verification
        })
        .select()
        .single();

    if (tenantError) {
        return { error: `Tenant creation failed: ${tenantError.message}` };
    }

    // 2. Create User (Admin)
    const { error: authError, data: authData } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name
            }
        }
    });

    if (authError || !authData.user) {
        return { error: `User creation failed: ${authError?.message}` };
    }

    // 3. Update Profile with Tenant ID and Role
    const { error: profileError } = await supabase
        .from('profiles')
        .update({
            tenant_id: tenant.id,
            role: 'admin',
            is_active: true
        })
        .eq('id', authData.user.id);

    if (profileError) {
        return { error: `Profile update failed: ${profileError.message}` };
    }

    return { success: true };
}

export async function logout(): Promise<void> {
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/auth/login');
}
