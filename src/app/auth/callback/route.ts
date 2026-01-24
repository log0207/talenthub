import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get('code');
    // if "next" is in param, use it as the redirect URL
    const next = searchParams.get('next') ?? '/dashboard/seeker';
    const roleParam = searchParams.get('role');

    if (code) {
        const supabase = await createClient();
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (!error) {
            // Check if profile exists, if not create one (though trigger handles this usually)
            // But for OAuth, we might want to ensure metadata is synced or specific role logic

            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role, tenant_id')
                    .eq('id', user.id)
                    .single();

                // If profile exists but role is potentially wrong (defaulted to candidate), we update it 
                // if a specific role was requested during sign up (e.g. recruiter)
                if (profile && roleParam && ['candidate', 'recruiter'].includes(roleParam)) {
                    if (profile.role !== roleParam) {
                        // Only update if current role is 'candidate' (default) to avoid overwriting admin roles
                        if (profile.role === 'candidate') {
                            await supabase
                                .from('profiles')
                                .update({ role: roleParam })
                                .eq('id', user.id);
                            // Update local variable for redirect logic
                            profile.role = roleParam;
                        }
                    }
                }

                // Redirect logic similar to login action
                if (profile) {
                    if (profile.role === 'system' || profile.role === 'admin' || profile.role === 'recruiter' || profile.role === 'hr_admin') {
                        if (profile.tenant_id) {
                            const { data: tenant } = await supabase
                                .from('tenants')
                                .select('slug')
                                .eq('id', profile.tenant_id)
                                .single();

                            if (tenant?.slug) {
                                const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http';
                                const host = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000';
                                return NextResponse.redirect(`${protocol}://${tenant.slug}.${host}/dashboard`);
                            }
                        }
                        return NextResponse.redirect(`${origin}/dashboard/admin`);
                    }
                    if (profile.role === 'candidate') {
                        return NextResponse.redirect(`${origin}/dashboard/seeker`);
                    }
                }
            }

            return NextResponse.redirect(`${origin}${next}`);
        }
    }

    // Return the user to an error page with instructions
    return NextResponse.redirect(`${origin}/auth/auth-code-error`);
}
