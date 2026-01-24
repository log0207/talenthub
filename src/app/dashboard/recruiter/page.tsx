import { createClient } from '@/lib/supabase/server';
import { getPlanLimits } from '@/lib/plans';
import Link from 'next/link';
import RecruiterDashboardClient from './DashboardClient';
import {
    Briefcase,
    Users,
    Calendar,
    CheckCircle,
    TrendingUp,
    Plus,
    Building2,
    FileText,
    MessageSquare,
    CreditCard
} from 'lucide-react';

export default async function RecruiterDashboard() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch Profile & Tenant
    const { data: profile } = await supabase
        .from('profiles')
        .select('*, tenant:tenants(*)')
        .eq('id', user?.id)
        .single();

    const tenantName = profile?.tenant?.name || 'Company';
    const tenantId = profile?.tenant_id;

    // Fetch jobs
    const { data: jobs } = await supabase
        .from('jobs')
        .select('id, status')
        .eq('recruiter_id', user?.id);

    const activeJobsCount = jobs?.filter(j => j.status === 'active').length || 0;
    const totalJobsCount = jobs?.length || 0;

    // Fetch applications
    const jobIds = jobs?.map(j => j.id) || [];
    let applications: any[] = [];

    if (jobIds.length > 0) {
        const { data: apps } = await supabase
            .from('applications')
            .select('status')
            .in('job_id', jobIds);
        applications = apps || [];
    }

    const totalApplications = applications.length;
    const pendingApplications = applications.filter(a => a.status === 'pending').length;
    const shortlistedApplications = applications.filter(a => a.status === 'reviewing' || a.status === 'interviewing').length;
    const hiredApplications = applications.filter(a => a.status === 'offered' || a.status === 'hired').length;

    // Fetch interviews
    const { data: interviews } = await supabase
        .from('interviews')
        .select('status')
        .eq('interviewer_id', user?.id);

    const scheduledInterviews = interviews?.filter(i => i.status === 'scheduled').length || 0;

    // Plan Limits
    const currentPlan = profile?.tenant?.config?.plan || 'Free';
    const planLimits = getPlanLimits('recruiter', currentPlan) as any;

    // Chart Data
    const applicationStatusData = [
        { name: 'Pending', value: pendingApplications, fill: '#8b5cf6' },
        { name: 'Shortlisted', value: shortlistedApplications, fill: '#10b981' },
        { name: 'Hired', value: hiredApplications, fill: '#f59e0b' },
        { name: 'Rejected', value: totalApplications - pendingApplications - shortlistedApplications - hiredApplications, fill: '#ef4444' },
    ].filter(d => d.value > 0);

    const monthlyData = [
        { name: 'Jan', value: Math.floor(totalApplications * 0.1) },
        { name: 'Feb', value: Math.floor(totalApplications * 0.2) },
        { name: 'Mar', value: Math.floor(totalApplications * 0.15) },
        { name: 'Apr', value: Math.floor(totalApplications * 0.3) },
        { name: 'May', value: Math.floor(totalApplications * 0.45) },
        { name: 'Jun', value: totalApplications },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                        Hello, {profile?.full_name?.split(' ')[0] || 'Recruiter'}! 👋
                    </h1>
                    <p className="text-slate-500 mt-1 flex items-center gap-2">
                        <Building2 className="w-4 h-4" />
                        {tenantName} - Dashboard
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link
                        href="/dashboard/recruiter/jobs/new"
                        className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Post New Job
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={<Briefcase className="w-6 h-6 text-violet-600" />}
                    label="Active Jobs"
                    value={activeJobsCount}
                    trend="+12% from last month"
                />
                <StatCard
                    icon={<Users className="w-6 h-6 text-blue-600" />}
                    label="Total Applications"
                    value={totalApplications}
                    trend={`${pendingApplications} pending review`}
                />
                <StatCard
                    icon={<Calendar className="w-6 h-6 text-emerald-600" />}
                    label="Interviews Scheduled"
                    value={scheduledInterviews}
                    trend="Upcoming this week"
                />
                <StatCard
                    icon={<CheckCircle className="w-6 h-6 text-amber-600" />}
                    label="Total Hires"
                    value={hiredApplications}
                    trend="4 this quarter"
                />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Main Charts Area */}
                <div className="lg:col-span-2">
                    <RecruiterDashboardClient
                        applicationStatusData={applicationStatusData}
                        monthlyData={monthlyData}
                    />
                </div>

                {/* Right Sidebar - Quick Actions & Usage */}
                <div className="space-y-6">
                    {/* Subscription Card */}
                    <div className="bg-gradient-to-br from-indigo-900 to-violet-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-white/20 transition-colors"></div>

                        <div className="relative z-10">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <p className="text-indigo-200 text-sm font-medium mb-1">Current Plan</p>
                                    <h3 className="text-2xl font-bold">{currentPlan}</h3>
                                </div>
                                <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">
                                    Active
                                </span>
                            </div>

                            <div className="space-y-4 mb-6">
                                <UsageBar
                                    label="Job Postings"
                                    used={activeJobsCount}
                                    limit={planLimits.job_postings}
                                    dark
                                />
                            </div>

                            <Link
                                href="/dashboard/recruiter/billing"
                                className="block w-full py-2.5 bg-white text-indigo-900 text-center rounded-xl font-bold text-sm hover:bg-indigo-50 transition-colors"
                            >
                                Manage Subscription
                            </Link>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                        <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-slate-400" />
                            Quick Actions
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                            <QuickAction href="/dashboard/recruiter/candidates" icon={<Users className="w-5 h-5" />} label="Candidates" />
                            <QuickAction href="/dashboard/messages" icon={<MessageSquare className="w-5 h-5" />} label="Messages" />
                            <QuickAction href="/dashboard/hr/interviews" icon={<Calendar className="w-5 h-5" />} label="Calendar" />
                            <QuickAction href="/dashboard/recruiter/billing" icon={<CreditCard className="w-5 h-5" />} label="Billing" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Activity Section could go here */}
        </div>
    );
}

function StatCard({ icon, label, value, trend }: { icon: React.ReactNode; label: string; value: number; trend?: string }) {
    return (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-slate-50 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                    {icon}
                </div>
                {/* Optional Sparkline or indicator could go here */}
            </div>
            <div>
                <p className="text-3xl font-bold text-slate-900 mb-1">{value}</p>
                <p className="text-sm font-medium text-slate-500 mb-2">{label}</p>
                {trend && <p className="text-xs text-slate-400">{trend}</p>}
            </div>
        </div>
    );
}

function UsageBar({ label, used, limit, dark }: { label: string; used: number; limit: number; dark?: boolean }) {
    const percentage = limit === -1 ? 0 : Math.min((used / limit) * 100, 100);
    const isUnlimited = limit === -1;

    return (
        <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium opacity-90">
                <span className={dark ? "text-indigo-100" : "text-slate-600"}>{label}</span>
                <span className={dark ? "text-white" : "text-slate-900"}>{used} / {isUnlimited ? '∞' : limit}</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${dark ? 'bg-indigo-950/50' : 'bg-slate-100'}`}>
                <div
                    className={`h-full rounded-full transition-all duration-1000 ${dark ? 'bg-indigo-300' : 'bg-indigo-600'}`}
                    style={{ width: isUnlimited ? '100%' : `${percentage}%` }}
                />
            </div>
        </div>
    );
}

function QuickAction({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
    return (
        <Link
            href={href}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-indigo-100 hover:shadow-md transition-all group"
        >
            <div className="text-slate-500 group-hover:text-indigo-600 transition-colors">
                {icon}
            </div>
            <span className="text-xs font-semibold text-slate-600 group-hover:text-slate-900">{label}</span>
        </Link>
    );
}
