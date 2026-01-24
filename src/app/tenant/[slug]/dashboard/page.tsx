import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

// Helpers for Stats
// (We could import from recruiter/page.tsx components if they are exported, but for safety I'll inline simplified versions or imports)
// Importing Client Component
import RecruiterDashboardClient from '@/app/dashboard/recruiter/DashboardClient';
import { getPlanLimits } from '@/lib/plans';

export default async function TenantDashboard({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // 1. Fetch Profile & Tenant
    const { data: profile } = await supabase
        .from('profiles')
        .select('*, tenant:tenants(*)')
        .eq('id', user?.id)
        .single();

    const tenantName = profile?.tenant?.name || slug;

    // 2. Fetch Stats (Identical logic to Recruiter Dashboard)
    // Note: This fetches stats for the LOGGED IN USER. 
    // Ideally we verify profile.tenant.slug == slug.
    if (profile?.tenant?.slug && profile.tenant.slug !== slug) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-xl font-bold text-red-600">Access Denied</h1>
                <p>You belong to {profile.tenant.name}, but you are visiting {slug}.</p>
                <Link href={`http://${profile.tenant.slug}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'}/dashboard`} className="text-blue-600 underline">
                    Go to your Dashboard
                </Link>
            </div>
        );
    }

    const { data: jobs } = await supabase.from('jobs').select('id, status').eq('recruiter_id', user?.id);
    const activeJobsCount = jobs?.filter(j => j.status === 'active').length || 0;
    const jobIds = jobs?.map(j => j.id) || [];

    let applications: any[] = [];
    if (user && jobIds.length > 0) {
        const { data: apps } = await supabase.from('applications').select('status').in('job_id', jobIds);
        applications = apps || [];
    }
    const totalApplications = applications.length;
    const pendingApplications = applications.filter(a => a.status === 'pending').length;
    const shortlistedApplications = applications.filter(a => a.status === 'reviewing' || 'interviewing').length;
    const hiredApplications = applications.filter(a => a.status === 'offered' || 'hired').length;

    const { data: interviews } = await supabase.from('interviews').select('status').eq('interviewer_id', user?.id);
    const scheduledInterviews = interviews?.filter(i => i.status === 'scheduled').length || 0;

    const currentPlan = profile?.tenant?.config?.plan || 'Free';
    const planLimits = getPlanLimits('recruiter', currentPlan) as any;

    const applicationStatusData = [
        { name: 'Pending', value: pendingApplications },
        { name: 'Shortlisted', value: shortlistedApplications },
        { name: 'Hired', value: hiredApplications },
    ].filter(d => d.value > 0);

    const monthlyData = [{ name: 'Current', value: totalApplications }]; // Simplified

    // Link Helper: Point to MAIN DOMAIN for actions because Subdomain routes don't exist yet
    const MAIN_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        {tenantName} Dashboard
                    </h1>
                    <p className="text-slate-500 mt-1">Agency Overview</p>
                </div>
                <div className="flex gap-3">
                    <a
                        href={`${MAIN_URL}/dashboard/recruiter/jobs/new`}
                        className="px-4 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors flex items-center gap-2"
                    >
                        <span>+</span> Post Job (Main Platform)
                    </a>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon="💼" label="Active Jobs" value={activeJobsCount} color="purple" />
                <StatCard icon="📨" label="Applications" value={totalApplications} color="cyan" />
                <StatCard icon="📅" label="Interviews" value={scheduledInterviews} color="green" />
                <StatCard icon="✅" label="Hires" value={hiredApplications} color="amber" />
            </div>

            {/* Charts Row */}
            <RecruiterDashboardClient
                applicationStatusData={applicationStatusData}
                monthlyData={monthlyData}
            />

            {/* Note about Managing */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700">
                <strong>Note:</strong> You are viewing the Tenant Dashboard on the subdomain.
                To manage jobs, candidates, and settings, please use the <a href={`${MAIN_URL}/dashboard/recruiter`} className="underline font-bold">Main Recruiter Dashboard</a>.
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Usage */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-900 mb-4">Plan Usage</h2>
                    <div className="space-y-4">
                        <UsageBar label="Active Jobs" used={activeJobsCount} limit={planLimits.job_postings} />
                    </div>
                </div>
            </div>

        </div>
    );
}

// Inline Components to ensure no import dependency issues
function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
    const gradients: Record<string, string> = {
        purple: 'from-violet-500 to-purple-600',
        cyan: 'from-cyan-500 to-blue-600',
        green: 'from-emerald-500 to-green-600',
        amber: 'from-amber-500 to-orange-600',
    };
    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${gradients[color]} flex items-center justify-center text-white text-lg`}>
                {icon}
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        </div>
    );
}

function UsageBar({ label, used, limit }: { label: string; used: number; limit: number }) {
    const percentage = limit === -1 ? 0 : Math.min((used / limit) * 100, 100);
    const isUnlimited = limit === -1;
    return (
        <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-slate-600">{label}</span>
                <span className="font-medium text-slate-900">{used}/{isUnlimited ? '∞' : limit}</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${percentage > 80 ? 'bg-red-500' : 'bg-violet-500'}`}
                    style={{ width: isUnlimited ? '0%' : `${percentage}%` }}
                />
            </div>
        </div>
    );
}
