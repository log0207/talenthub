import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import AdminDashboardClient from './DashboardClient';

export default async function AdminDashboard() {
    const supabase = await createClient();

    // Fetch user stats
    const { count: candidatesCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'candidate');
    const { count: recruitersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'recruiter');
    const candidates = candidatesCount || 0;
    const recruiters = recruitersCount || 0;

    // For pending verifications, check verification_status and filter for candidates (to match verification list)
    const { count: pendingVerificationsCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true })
        .eq('verification_status', 'pending')
        .eq('role', 'candidate');
    const pendingVerifications = pendingVerificationsCount || 0;

    // Tenant Stats
    const { count: totalTenantsCount } = await supabase.from('tenants').select('*', { count: 'exact', head: true });
    const { count: pendingTenantsCount } = await supabase.from('tenants').select('*', { count: 'exact', head: true }).eq('status', 'pending');
    const totalTenants = totalTenantsCount || 0;
    const pendingTenants = pendingTenantsCount || 0;

    const { count: totalJobsCount } = await supabase.from('jobs').select('*', { count: 'exact', head: true });
    const totalJobs = totalJobsCount || 0;

    const { count: totalApplicationsCount } = await supabase.from('applications').select('*', { count: 'exact', head: true });
    const totalApplications = totalApplicationsCount || 0;

    // Fetch subscription stats
    const freeUsers = 0;
    const paidUsers = 0;

    // Get recent users
    const { data: recentUsers } = await supabase
        .from('profiles')
        .select('name:full_name, email, role, createdAt:created_at')
        .in('role', ['candidate', 'recruiter'])
        .order('created_at', { ascending: false })
        .limit(5);

    // Chart data
    const userDistributionData = [
        { name: 'Candidates', value: candidates },
        { name: 'Recruiters', value: recruiters },
        { name: 'Tenants', value: totalTenants },
    ];

    const subscriptionData = [
        { name: 'Free', value: freeUsers },
        { name: 'Paid', value: paidUsers },
    ];

    // Real monthly growth data (cumulative users)
    const monthlyGrowthData = [];
    const today = new Date();

    for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
        // End of the month (start of next month)
        const nextMonthDate = new Date(today.getFullYear(), today.getMonth() - i + 1, 1);

        // Count users created up to the end of this month
        const { count } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .lt('created_at', nextMonthDate.toISOString())
            .in('role', ['candidate', 'recruiter']);

        monthlyGrowthData.push({
            name: monthDate.toLocaleString('default', { month: 'short' }),
            value: count || 0
        });
    }

    const totalRevenue = 0;

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard 👑</h1>
                    <p className="text-slate-500 mt-1">Platform overview and management</p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-slate-500">Total Revenue</p>
                    <p className="text-2xl font-bold text-emerald-600">₹{totalRevenue.toLocaleString()}</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <StatCard icon="🏢" label="Tenants" value={totalTenants} color="purple" />
                <StatCard
                    icon="⏳"
                    label="Pending Tenants"
                    value={pendingTenants}
                    color={pendingTenants > 0 ? 'red' : 'purple'}
                    highlight={pendingTenants > 0}
                />
                <StatCard icon="👤" label="Candidates" value={candidates} color="cyan" />
                <StatCard icon="💼" label="Jobs" value={totalJobs} color="green" />
                <StatCard icon="📨" label="Applications" value={totalApplications} color="amber" />
                <StatCard
                    icon="🔍"
                    label="Pending Verification"
                    value={pendingVerifications}
                    color={pendingVerifications > 0 ? 'red' : 'blue'}
                    highlight={pendingVerifications > 0}
                />
            </div>

            {/* Alerts */}
            <div className="space-y-3">
                {pendingTenants > 0 && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-2xl">
                        <div className="flex items-start gap-3">
                            <span className="text-lg">⚠️</span>
                            <div className="flex-1">
                                <p className="font-medium text-red-800">Tenant Approval Required</p>
                                <p className="text-sm text-red-700 mt-0.5">
                                    {pendingTenants} new agency registration(s) awaiting approval
                                </p>
                            </div>
                            <Link
                                href="/dashboard/admin/tenants"
                                className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700"
                            >
                                Review Tenants
                            </Link>
                        </div>
                    </div>
                )}
                {pendingVerifications > 0 && (
                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                        <div className="flex items-start gap-3">
                            <span className="text-lg">⚠️</span>
                            <div className="flex-1">
                                <p className="font-medium text-amber-800">Verification Required</p>
                                <p className="text-sm text-amber-700 mt-0.5">
                                    {pendingVerifications} profile(s) awaiting verification
                                </p>
                            </div>
                            <Link
                                href="/dashboard/admin/verifications"
                                className="px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-medium hover:bg-amber-700"
                            >
                                Review Profiles
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* Charts Row */}
            <AdminDashboardClient
                userDistributionData={userDistributionData}
                subscriptionData={subscriptionData}
                monthlyGrowthData={monthlyGrowthData}
            />

            {/* Bottom Row */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Recent Users */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-slate-900">Recent Users</h2>
                        <Link href="/dashboard/admin/verifications" className="text-sm text-blue-600 hover:underline">
                            View All →
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentUsers?.map((user: any) => (
                            <div key={user.email} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                                <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-slate-700 font-semibold border border-slate-200">
                                    {user.name?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-slate-900 truncate">{user.name}</p>
                                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                </div>
                                <div className="text-right">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.role === 'recruiter' ? 'bg-cyan-50 text-cyan-700 border border-cyan-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                                        }`}>
                                        {user.role}
                                    </span>
                                    <p className="text-xs text-slate-400 mt-1">
                                        {new Date(user.createdAt).toLocaleDateString('en-GB')}
                                    </p>
                                </div>
                            </div>
                        )) || <p className="text-sm text-slate-500 p-3">No recent users</p>}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <h2 className="font-semibold text-slate-900 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-3">
                        <ActionCard
                            href="/dashboard/admin/tenants"
                            icon="🏢"
                            label="Tenants"
                            badge={pendingTenants > 0 ? String(pendingTenants) : undefined}
                        />
                        <ActionCard
                            href="/dashboard/admin/verifications"
                            icon="✓"
                            label="Review Profiles"
                            badge={pendingVerifications > 0 ? String(pendingVerifications) : undefined}
                        />
                        <ActionCard href="/dashboard/admin/matches" icon="🔗" label="Manage Matches" />
                        <ActionCard href="/dashboard/admin/billing" icon="💳" label="Billing" />
                        <ActionCard href="/dashboard/admin/orders" icon="📋" label="Orders" />
                        <ActionCard href="/dashboard/messages" icon="💬" label="Messages" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, color, highlight }: { icon: string; label: string; value: number; color: string; highlight?: boolean }) {
    const gradients: Record<string, string> = {
        purple: 'bg-purple-50 text-purple-600 border-purple-200',
        cyan: 'bg-cyan-50 text-cyan-600 border-cyan-200',
        green: 'bg-emerald-50 text-emerald-600 border-emerald-200',
        amber: 'bg-amber-50 text-amber-600 border-amber-200',
        red: 'bg-red-50 text-red-600 border-red-200',
        blue: 'bg-blue-50 text-blue-600 border-blue-200',
    };

    return (
        <div className={`bg-white rounded-2xl border ${highlight ? 'border-amber-300 bg-amber-50' : 'border-slate-200'} p-5 hover:shadow-lg transition-all`}>
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg border ${gradients[color] || gradients.purple}`}>
                {icon}
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        </div>
    );
}

function ActionCard({ href, icon, label, badge }: { href: string; icon: string; label: string; badge?: string }) {
    return (
        <Link href={href} className="flex items-center gap-3 p-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 hover:shadow-sm transition-all">
            <span className="text-xl">{icon}</span>
            <span className="text-sm font-medium text-slate-700 flex-1">{label}</span>
            {badge && (
                <span className="px-2 py-0.5 text-xs font-medium bg-amber-100 text-amber-700 rounded-full">
                    {badge}
                </span>
            )}
        </Link>
    );
}
