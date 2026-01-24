import { getTenantPlacements, getRecruiterStats } from '../actions';
import PlacementsClient from '@/app/dashboard/recruiter/placements/PlacementsClient';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function PlacementsPage() {
    const { placements, error } = await getTenantPlacements();
    const stats = await getRecruiterStats();

    const supabase = await createClient();

    // Get accepted candidates for creating placements
    const { data: acceptedRecommendations } = await supabase
        .from('recommendations')
        .select(`
            *,
            candidate:profiles!recommendations_candidate_id_fkey(id, full_name, email),
            job:jobs(id, title)
        `)
        .eq('status', 'accepted');

    // Get tenant jobs
    const { data: { user } } = await supabase.auth.getUser();
    const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user?.id || '').single();

    const { data: jobs } = await supabase
        .from('jobs')
        .select('id, title')
        .eq('tenant_id', profile?.tenant_id || '')
        .eq('status', 'active');

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading placements: {error}</p>
                </div>
            </div>
        );
    }

    const activePlacements = placements.filter(p => p.status === 'active').length;
    const completedPlacements = placements.filter(p => p.status === 'completed').length;
    const totalFees = placements.reduce((sum, p) => sum + (Number(p.placement_fee) || 0), 0);

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                        <Link href="/dashboard/recruiter" className="hover:text-violet-600">Company</Link>
                        <span>/</span>
                        <span>Placements</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Placements 🎯</h1>
                    <p className="text-slate-500 mt-1">Track hired candidates and placement history</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-600">{placements.length}</p>
                    <p className="text-sm text-slate-500">Total Placements</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white text-lg">
                        ✅
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{activePlacements}</p>
                    <p className="text-sm text-slate-500">Active</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-lg">
                        🏆
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{completedPlacements}</p>
                    <p className="text-sm text-slate-500">Completed</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-lg">
                        👥
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{stats?.acceptedCandidates || 0}</p>
                    <p className="text-sm text-slate-500">Accepted Candidates</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-lg">
                        💰
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">₹{totalFees.toLocaleString()}</p>
                    <p className="text-sm text-slate-500">Total Fees</p>
                </div>
            </div>

            {/* Client Component */}
            <PlacementsClient
                placements={placements}
                acceptedCandidates={acceptedRecommendations || []}
                jobs={jobs || []}
            />
        </div>
    );
}
