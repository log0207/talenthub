import { createClient } from '@/lib/supabase/server';

export type Session = {
    user: {
        id: string;
        name: string;
        email: string;
        image?: string;
        role: string;
        tenant_id?: string;
        tenant_slug?: string;
        subscription?: {
            plan: string;
        };
    } | null;
} | null;

export async function auth(): Promise<Session> {
    const supabase = await createClient();

    // Get auth user
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return null;
    }

    // Get Profile for role and extra details
    const { data: profile } = await supabase
        .from('profiles')
        .select('*, tenant:tenants(slug, config)')
        .eq('id', user.id)
        .single();

    if (!profile) {
        return {
            user: {
                id: user.id,
                name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
                email: user.email!,
                image: user.user_metadata?.avatar_url,
                role: 'candidate',
            }
        };
    }

    // Determine plan
    let plan = 'Free';
    if (profile.role === 'recruiter' || profile.role === 'admin' || profile.role === 'hr_admin') {
        const tenantConfig = Array.isArray(profile.tenant) ? profile.tenant[0]?.config : (profile.tenant as any)?.config;
        plan = tenantConfig?.plan || 'Free';
    } else {
        // Seeker plan (stored in profile config or plan column if exists)
        // Assuming it might be on profile directly or in a config field
        plan = (profile as any).plan || (profile as any).config?.plan || 'Free';
    }

    return {
        user: {
            id: profile.id,
            name: profile.full_name || profile.display_name || user.email?.split('@')[0] || 'User',
            email: profile.email || user.email!,
            image: profile.avatar_url || user.user_metadata?.avatar_url,
            role: profile.role || 'candidate',
            tenant_id: profile.tenant_id,
            tenant_slug: profile.tenant?.slug,
            subscription: { plan }
        }
    };
}

// Mock handlers/signIn/signOut for compatibility if needed,
// but we should replace their usage with direct Supabase actions.
// For now, exporting dummies or removing them if unused.
// Checking usages in codebase would be wise, but `auth()` is the main one.
