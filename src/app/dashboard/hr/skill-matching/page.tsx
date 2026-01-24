import { findSkillMatches, getSkillMatches } from '../actions';
import SkillMatchingClient from './SkillMatchingClient';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function SkillMatchingPage() {
    const { matches: existingMatches, error } = await getSkillMatches();
    const { matches: potentialMatches } = await findSkillMatches();

    const supabase = await createClient();

    // Get all active jobs for filtering
    const { data: activeJobs } = await supabase
        .from('jobs')
        .select('id, title, tenant:tenants(name)')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

    // Get tenants for filtering
    const { data: tenants } = await supabase
        .from('tenants')
        .select('id, name')
        .eq('status', 'active');

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading skill matches: {error}</p>
                </div>
            </div>
        );
    }

    // Calculate stats
    const pendingCount = existingMatches.filter(m => m.status === 'pending').length;
    const recommendedCount = existingMatches.filter(m => m.status === 'recommended').length;
    const acceptedCount = existingMatches.filter(m => m.status === 'accepted').length;
    const avgMatchScore = potentialMatches.length > 0
        ? Math.round(potentialMatches.reduce((sum, m) => sum + m.match_score, 0) / potentialMatches.length)
        : 0;

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                        <Link href="/dashboard/hr" className="hover:text-violet-600">HR</Link>
                        <span>/</span>
                        <span>Skill Matching</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Skill Matching 🔗</h1>
                    <p className="text-slate-500 mt-1">Match candidates with job requirements</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-cyan-600">{potentialMatches.length}</p>
                    <p className="text-sm text-slate-500">Potential Matches</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white text-lg">
                        🔍
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{potentialMatches.length}</p>
                    <p className="text-sm text-slate-500">New Matches Found</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-lg">
                        📝
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{pendingCount}</p>
                    <p className="text-sm text-slate-500">Pending Review</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-lg">
                        📨
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{recommendedCount}</p>
                    <p className="text-sm text-slate-500">Recommended</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white text-lg">
                        🎯
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{avgMatchScore}%</p>
                    <p className="text-sm text-slate-500">Avg Match Score</p>
                </div>
            </div>

            {/* Client Component */}
            <SkillMatchingClient
                potentialMatches={potentialMatches}
                existingMatches={existingMatches}
                activeJobs={activeJobs || []}
                tenants={tenants || []}
            />
        </div>
    );
}
