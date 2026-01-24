import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import SeekerDashboardClient from './DashboardClient';
import { UsageMeter } from '@/components/usage/UsageMeter';
import { getPlanLimits } from '@/lib/plans';
import {
    Briefcase,
    FileText,
    Calendar,
    MessageSquare,
    MapPin,
    DollarSign,
    Clock,
    Search,
    User,
    Award,
    Zap,
    LayoutDashboard
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default async function SeekerDashboard() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch Profile
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

    // Verification Status
    const verificationStatus: string = (profile as any)?.verification_status || 'pending';

    // Fetch Applications
    const { data: applications } = await supabase
        .from('applications')
        .select(`
            id,
            status,
            created_at,
            job:jobs (
                id,
                title,
                location,
                job_type,
                recruiter_id
            )
        `)
        .eq('candidate_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10);

    const apps = applications || [];

    // Fetch aggregated stats
    const { count: totalApplicationsCount } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('candidate_id', user?.id || '');

    const { count: pendingCount } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('candidate_id', user?.id || '')
        .eq('status', 'pending');

    const { count: reviewingCount } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('candidate_id', user?.id || '')
        .eq('status', 'reviewing');

    const { count: interviewingCount } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('candidate_id', user?.id || '')
        .eq('status', 'interviewing');

    const totalApplications = totalApplicationsCount || 0;
    const pendingApplications = pendingCount || 0;
    const shortlistedApplications = (reviewingCount || 0) + (interviewingCount || 0);

    // Get Plan Limits
    const currentPlan = profile?.subscription_plan || 'Free';
    const limits = getPlanLimits(profile?.role || 'candidate', currentPlan) as any;
    const maxApplications = limits.applications_per_month;

    // Calculate usage
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { count: monthlyApps } = await supabase
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('candidate_id', user?.id || '')
        .gte('created_at', startOfMonth.toISOString());

    const usageValue = monthlyApps || 0;

    // Fetch Interviews
    const { data: interviews } = await supabase
        .from('interviews')
        .select(`
            id,
            scheduled_at,
            status,
            meeting_link
        `)
        .eq('candidate_id', user?.id)
        .gte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: true })
        .limit(3);

    // Fetch Recent Jobs (Active)
    const { data: recentJobs } = await supabase
        .from('jobs')
        .select(`
            id,
            title,
            location,
            job_type,
            salary_min,
            salary_max,
            created_at,
            tenant:tenants (
                name
            )
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(5);

    // Helper to format jobs
    const formattedJobs = (recentJobs || []).map((job: any) => ({
        id: job.id,
        title: job.title,
        company: job.tenant?.name || 'Company',
        location: job.location || 'Remote',
        job_type: job.job_type,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        createdAt: job.created_at,
    }));

    // Check applied status
    const appliedJobIds = new Set(apps.map((a: any) => a.job?.id));

    // Chart Data
    const applicationStatusData = [
        { name: 'Pending', value: pendingApplications, fill: '#f59e0b' },
        { name: 'Shortlisted', value: shortlistedApplications, fill: '#10b981' },
        { name: 'Rejected', value: totalApplications - pendingApplications - shortlistedApplications, fill: '#ef4444' },
    ].filter(d => d.value > 0);

    // Profile Completion
    const profileFields = [
        profile?.full_name,
        profile?.skills?.length > 0,
        profile?.avatar_url,
    ];
    const completedFields = profileFields.filter(Boolean).length;
    const profileCompletion = Math.round((completedFields / 3) * 100) || 10;

    const userName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'there';

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                        Welcome back, {userName}! 👋
                    </h1>
                    <p className="text-slate-500 mt-1 flex items-center gap-2">
                        <LayoutDashboard className="w-4 h-4" />
                        Candidate Dashboard
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2 border ${verificationStatus === 'verified'
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                        {verificationStatus === 'verified' ? (
                            <><Award className="w-4 h-4" /> Verified Talent</>
                        ) : (
                            <><Clock className="w-4 h-4" /> Pending Verification</>
                        )}
                    </span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    icon={<FileText className="w-6 h-6 text-violet-600" />}
                    label="Total Applications"
                    value={totalApplications}
                    color="purple"
                    trend="All time"
                />
                <StatCard
                    icon={<Clock className="w-6 h-6 text-amber-600" />}
                    label="Pending Review"
                    value={pendingApplications}
                    color="amber"
                    trend="Awaiting response"
                />
                <StatCard
                    icon={<Zap className="w-6 h-6 text-emerald-600" />}
                    label="Shortlisted"
                    value={shortlistedApplications}
                    color="green"
                    trend="You're moving forward!"
                />
                <StatCard
                    icon={<Calendar className="w-6 h-6 text-cyan-600" />}
                    label="Upcoming Interviews"
                    value={interviews?.length || 0}
                    color="cyan"
                    trend="Check your schedule"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Charts & Jobs */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Charts */}
                    <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Award className="w-5 h-5 text-indigo-500" />
                            Application Overview
                        </h2>
                        <SeekerDashboardClient
                            applicationStatusData={applicationStatusData}
                            profileCompletion={profileCompletion}
                        />
                    </div>

                    {/* Recent Jobs */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Search className="w-5 h-5 text-violet-500" />
                                Recommended Jobs
                            </h2>
                            <Link href="/dashboard/seeker/jobs" className="text-sm font-semibold text-violet-600 hover:text-violet-700 hover:underline">
                                View All Jobs →
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {formattedJobs.length > 0 ? formattedJobs.map((job) => {
                                const hasApplied = appliedJobIds.has(job.id);
                                return (
                                    <div key={job.id} className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50/50 hover:bg-white hover:shadow-md hover:scale-[1.01] transition-all border border-transparent hover:border-slate-100">
                                        <div className="mb-3 sm:mb-0">
                                            <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                            <p className="text-sm text-slate-500 font-medium mb-2">{job.company}</p>
                                            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                                                <span className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200"><MapPin className="w-3 h-3" /> {job.location}</span>
                                                <span className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200"><Briefcase className="w-3 h-3" /> {job.job_type}</span>
                                                {job.salary_min && (
                                                    <span className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200"><DollarSign className="w-3 h-3" /> {job.salary_min / 1000}k - {job.salary_max / 1000}k</span>
                                                )}
                                            </div>
                                        </div>
                                        {hasApplied ? (
                                            <Link
                                                href="/dashboard/seeker/applications"
                                                className="px-4 py-2 text-sm font-semibold text-green-700 bg-green-100/50 rounded-xl border border-green-200 flex items-center gap-2 group-hover:bg-green-100 transition-colors shrink-0"
                                            >
                                                <Award className="w-4 h-4" /> Applied
                                            </Link>
                                        ) : (
                                            <Link
                                                href={`/dashboard/seeker/jobs/${job.id}`}
                                                className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-xl hover:bg-indigo-600 transition-all shadow-md active:scale-95 shrink-0 text-center"
                                            >
                                                View Details
                                            </Link>
                                        )}
                                    </div>
                                );
                            }) : (
                                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                    <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                    <p className="text-slate-500 font-medium">No open positions found</p>
                                    <p className="text-sm text-slate-400">Check back later for new opportunities</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Quick Actions & Interviews */}
                <div className="space-y-8">
                    {/* Quick Actions */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Actions</h2>
                        <div className="space-y-2">
                            <ActionLink href="/dashboard/seeker/jobs" icon={<Search className="w-4 h-4" />} label="Find a Job" />
                            <ActionLink href="/dashboard/seeker/applications" icon={<FileText className="w-4 h-4" />} label="My Applications" />
                            <ActionLink href="/dashboard/seeker/interviews" icon={<Calendar className="w-4 h-4" />} label="Schedule" />
                            <ActionLink href="/dashboard/messages" icon={<MessageSquare className="w-4 h-4" />} label="Messages" />
                        </div>
                    </div>

                    {/* Profile Completion */}
                    <div className="bg-gradient-to-br from-indigo-50 to-white rounded-3xl border border-indigo-100 p-6 relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <h2 className="font-bold text-slate-900">Profile Strength</h2>
                            <span className="px-2 py-1 bg-white rounded-lg text-xs font-bold text-indigo-600 shadow-sm">{profileCompletion}%</span>
                        </div>

                        <div className="relative pt-2 pb-6 z-10">
                            <div className="h-3 bg-white rounded-full overflow-hidden border border-indigo-100">
                                <div
                                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-1000 ease-out"
                                    style={{ width: `${profileCompletion}%` }}
                                />
                            </div>
                        </div>

                        {profileCompletion < 100 ? (
                            <div className="relative z-10">
                                <p className="text-sm text-slate-600 mb-3">Complete your profile to stand out to recruiters.</p>
                                <Link href="/dashboard/seeker/profile" className="block w-full py-2 bg-indigo-600 text-white text-center rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20">
                                    Complete Profile
                                </Link>
                            </div>
                        ) : (
                            <div className="relative z-10 flex items-center gap-2 text-green-600 text-sm font-semibold">
                                <Award className="w-5 h-5" />
                                All set! You look great.
                            </div>
                        )}
                    </div>

                    {/* Upcoming Interviews */}
                    {interviews && interviews.length > 0 && (
                        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                            <h2 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <Calendar className="w-5 h-5 text-indigo-500" />
                                Upcoming
                            </h2>
                            <div className="space-y-3">
                                {interviews.map((interview: any) => (
                                    <Link
                                        key={interview.id}
                                        href={`/dashboard/meet/${interview.id}`}
                                        className="flex items-center gap-4 p-3 rounded-2xl bg-indigo-50/50 hover:bg-indigo-50 transition-colors border border-transparent hover:border-indigo-100"
                                    >
                                        <div className="w-12 h-12 rounded-xl bg-white flex flex-col items-center justify-center border border-indigo-100 shadow-sm shrink-0 text-indigo-900">
                                            <span className="text-xs font-bold uppercase">{new Date(interview.scheduled_at).toLocaleDateString('en-US', { month: 'short' })}</span>
                                            <span className="text-lg font-bold leading-none">{new Date(interview.scheduled_at).getDate()}</span>
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-900 text-sm">Interview Call</p>
                                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                                                {new Date(interview.scheduled_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Usage Meter */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                        <h2 className="font-bold text-slate-900 mb-4">Plan Usage</h2>
                        <UsageMeter
                            label="Applications this month"
                            used={usageValue}
                            limit={maxApplications}
                            className="mb-4"
                        />
                        {maxApplications !== -1 && usageValue >= maxApplications * 0.8 && (
                            <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-3">
                                <div className="p-1.5 bg-amber-100 rounded-full text-amber-600 mt-0.5">
                                    <Zap className="w-3 h-3" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-amber-800">Running low?</p>
                                    <Link href="/dashboard/seeker/billing" className="text-xs text-amber-600 hover:underline font-medium">
                                        Upgrade your plan
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, color, trend }: { icon: React.ReactNode; label: string; value: number; color: string; trend?: string }) {
    return (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-slate-50 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                    {icon}
                </div>
            </div>
            <div>
                <p className="text-3xl font-bold text-slate-900 mb-1">{value}</p>
                <p className="text-sm font-medium text-slate-500 mb-2">{label}</p>
                {trend && <p className="text-xs text-slate-400 font-medium">{trend}</p>}
            </div>
        </div>
    );
}

function ActionLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
    return (
        <Link href={href} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-all group">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                {icon}
            </div>
            <span className="text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">{label}</span>
            <span className="ml-auto text-slate-300 group-hover:translate-x-1 transition-transform">→</span>
        </Link>
    );
}
