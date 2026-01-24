'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TenantRegisterForm() {
    const router = useRouter();
    const supabase = createClient();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [fullName, setFullName] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Auto-generate slug from company name
    const slug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // 1. Check if slug exists (Public check)
            const { data: existingTenant } = await supabase
                .from('tenants')
                .select('id')
                .eq('slug', slug)
                .single();

            if (existingTenant) {
                throw new Error('Company URL is already taken. Please choose another name.');
            }

            // 2. Sign Up User
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        // Don't set tenant_id yet, done after insert
                    },
                },
            });

            if (authError) throw authError;
            if (!authData.user) throw new Error('Registration failed (no user returned)');

            // 3. Create Tenant
            // Note: RLS must allow AUTHENTICATED users to INSERT into tenants. 
            // We assume 'status' defaults to 'pending' or 'active'.
            const { data: tenantData, error: tenantError } = await supabase
                .from('tenants')
                .insert({
                    name: companyName,
                    slug: slug,
                    status: 'active', // Auto-activate for demo? Or pending?
                })
                .select()
                .single();

            if (tenantError) {
                // If fail, we should arguably delete the user? 
                // Or just show error.
                throw new Error(`Failed to create company: ${tenantError.message}`);
            }

            // 4. Link User to Tenant (Update Profile)
            // Profile is created via Trigger usually. We need to update it with tenant_id and role.
            // Wait for trigger? Or update directly. Trigger might have race condition.
            // Safer to Update.

            const { error: profileError } = await supabase
                .from('profiles')
                .update({
                    tenant_id: tenantData.id,
                    role: 'admin', // First user is Admin
                    full_name: fullName
                })
                .eq('id', authData.user.id);

            if (profileError) {
                throw new Error(`Failed to setup profile: ${profileError.message}`);
            }

            // Success -> Redirect
            router.push('/dashboard/recruiter');
            router.refresh();

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'An error occurred during registration');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
                <div className="p-3 bg-red-50 text-red-700 text-sm rounded-xl">
                    {error}
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    required
                />
                <p className="text-xs text-slate-400 mt-1">
                    Your URL: talenthub.com/tenant/{slug || '...'}
                </p>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Work Email</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    required
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    required
                    minLength={6}
                />
            </div>

            <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
            >
                {loading ? 'Creating Account...' : 'Register Company'}
            </button>

            <p className="text-center text-sm text-slate-500">
                Already have an account? <Link href="/auth/login" className="text-violet-600 hover:underline">Sign in</Link>
            </p>
        </form>
    );
}
