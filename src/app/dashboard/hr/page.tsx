import { getHRStats, getPendingVerifications } from './actions';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export default async function HRDashboard() {
    const stats = await getHRStats();
    const { candidates: pendingCandidates } = await getPendingVerifications();

    const supabase = await createClient();

    // Get upcoming interviews
    const { data: upcomingInterviews } = await supabase
        .from('interviews')
        .select(`
            *,
            candidate:profiles!interviews_candidate_id_fkey(full_name, email),
            application:applications(job:jobs(title))
        `)
        .eq('status', 'scheduled')
        .gte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: true })
        .limit(5);

    // Get recent placements
    const { data: recentPlacements, count: placementCount } = await supabase
        .from('placements')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false })
        .limit(5);

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">HR Dashboard 👔</h1>
                    <p className="text-slate-500 mt-1">Manage candidates, interviews, and placements</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-violet-600">{stats.verifiedCandidates}</p>
                    <p className="text-sm text-slate-500">Verified Candidates</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <StatCard
                    icon="⏳"
                    label="Pending Verification"
                    value={stats.pendingVerifications}
                    color="amber"
                    highlight={stats.pendingVerifications > 0}
                />
                <StatCard icon="✅" label="Verified" value={stats.verifiedCandidates} color="emerald" />
                <StatCard icon="🔗" label="Total Matches" value={stats.totalMatches} color="cyan" />
                <StatCard icon="📝" label="Pending Matches" value={stats.pendingMatches} color="violet" />
                <StatCard
                    icon="📨"
                    label="Recommendations"
                    value={stats.pendingRecommendations}
                    color="blue"
                />
                <StatCard icon="🎯" label="Accepted" value={stats.acceptedRecommendations} color="green" />
            </div>

            {/* Alerts */}
            {stats.pendingVerifications > 0 && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                    <div className="flex items-start gap-3">
                        <span className="text-lg">⚠️</span>
                        <div className="flex-1">
                            <p className="font-medium text-amber-800">Verification Required</p>
                            <p className="text-sm text-amber-700 mt-0.5">
                                {stats.pendingVerifications} candidate profile(s) awaiting verification
                            </p>
                        </div>
                        <Link
                            href="/dashboard/hr/candidates"
                            className="px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-medium hover:bg-amber-700"
                        >
                            Review Now
                        </Link>
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <ActionCard href="/dashboard/hr/candidates" icon="👥" label="Verify Candidates" badge={stats.pendingVerifications > 0 ? String(stats.pendingVerifications) : undefined} />
                <ActionCard href="/dashboard/hr/skill-matching" icon="🔗" label="Skill Matching" />
                <ActionCard href="/dashboard/hr/interviews" icon="📅" label="Interviews" />
                <ActionCard href="/dashboard/messages" icon="💬" label="Messages" />
            </div>

            {/* Content Row */}
            <div className="grid md:grid-cols-2 gap-6">
                {/* Pending Verifications */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-slate-900">Pending Verifications</h2>
                        <Link href="/dashboard/hr/candidates" className="text-sm text-violet-600 hover:underline">
                            View All →
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {pendingCandidates.slice(0, 5).map((candidate: any) => (
                            <div key={candidate.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-semibold">
                                    {candidate.full_name?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-slate-900 truncate">{candidate.full_name || 'No Name'}</p>
                                    <p className="text-xs text-slate-500 truncate">{candidate.email}</p>
                                </div>
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                    Pending
                                </span>
                            </div>
                        ))}
                        {pendingCandidates.length === 0 && (
                            <p className="text-sm text-slate-500 text-center py-8">No pending verifications 🎉</p>
                        )}
                    </div>
                </div>

                {/* Upcoming Interviews */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold text-slate-900">Upcoming Interviews</h2>
                        <Link href="/dashboard/hr/interviews" className="text-sm text-violet-600 hover:underline">
                            View All →
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {upcomingInterviews?.map((interview: any) => (
                            <div key={interview.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white font-semibold">
                                    {interview.candidate?.full_name?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium text-slate-900 truncate">{interview.candidate?.full_name}</p>
                                    <p className="text-xs text-slate-500 truncate">{interview.application?.job?.title}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-medium text-slate-700">
                                        {new Date(interview.scheduled_at).toLocaleDateString('en-GB')}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {new Date(interview.scheduled_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {(!upcomingInterviews || upcomingInterviews.length === 0) && (
                            <p className="text-sm text-slate-500 text-center py-8">No upcoming interviews</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, color, highlight }: { icon: string; label: string; value: number; color: string; highlight?: boolean }) {
    const gradients: Record<string, string> = {
        amber: 'from-amber-500 to-orange-600',
        emerald: 'from-emerald-500 to-green-600',
        cyan: 'from-cyan-500 to-blue-600',
        violet: 'from-violet-500 to-purple-600',
        blue: 'from-blue-500 to-indigo-600',
        green: 'from-green-500 to-emerald-600',
    };

    return (
        <div className={`bg-white rounded-2xl border ${highlight ? 'border-amber-300 bg-amber-50' : 'border-slate-200'} p-4 hover:shadow-md transition-all`}>
            <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${gradients[color]} flex items-center justify-center text-white text-lg`}>
                {icon}
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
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
