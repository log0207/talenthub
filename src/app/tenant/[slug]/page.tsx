import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';

export default async function TenantPage(props: { params: Promise<{ slug: string }> }) {
    const params = await props.params;
    const supabase = await createClient();

    const { data: tenant } = await supabase
        .from('tenants')
        .select('*')
        .eq('slug', params.slug)
        .single();

    if (!tenant) {
        return notFound();
    }

    if (tenant.status === 'pending') {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-amber-50">
                <h1 className="text-3xl font-bold text-amber-800 mb-2">Account Pending Approval</h1>
                <p className="text-amber-700">This agency account is currently under review by the administrator.</p>
                <p className="text-sm text-amber-600 mt-4">Please check back later.</p>
            </div>
        );
    }

    if (tenant.status === 'suspended') {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-red-50">
                <h1 className="text-3xl font-bold text-red-800 mb-2">Account Suspended</h1>
                <p className="text-red-700">Access to this agency has been suspended.</p>
            </div>
        );
    }

    // Active Tenant Landing
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">Welcome to {tenant.name}</h1>
            <p className="text-slate-600">Powered by TalentHub</p>
            <a href="/auth/login" className="mt-8 px-6 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-700">
                Log In to Agency
            </a>
        </div>
    );
}
