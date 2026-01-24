import { getPendingVerifications } from '../actions';
import CandidatesClient from '@/app/dashboard/hr/candidates/CandidatesClient';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function HRCandidatesPage() {
    const { candidates: pendingCandidates, error: pendingError } = await getPendingVerifications();

    const supabase = await createClient();

    // Get recently verified/rejected candidates
    const { data: recentlyProcessed } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'candidate')
        .in('verification_status', ['verified', 'rejected'])
        .order('verified_at', { ascending: false })
        .limit(10);

    if (pendingError) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading candidates: {pendingError}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                        <Link href="/dashboard/hr" className="hover:text-violet-600">HR</Link>
                        <span>/</span>
                        <span>Candidates</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Candidate Verification 👥</h1>
                    <p className="text-slate-500 mt-1">Review and verify candidate profiles</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-amber-600">{pendingCandidates.length}</p>
                    <p className="text-sm text-slate-500">Pending Review</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-lg">
                        ⏳
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{pendingCandidates.length}</p>
                    <p className="text-sm text-slate-500">Pending</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white text-lg">
                        ✅
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">
                        {recentlyProcessed?.filter(c => c.verification_status === 'verified').length || 0}
                    </p>
                    <p className="text-sm text-slate-500">Recently Verified</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-white text-lg">
                        ❌
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">
                        {recentlyProcessed?.filter(c => c.verification_status === 'rejected').length || 0}
                    </p>
                    <p className="text-sm text-slate-500">Recently Rejected</p>
                </div>
            </div>

            {/* Client Component */}
            <CandidatesClient
                pendingCandidates={pendingCandidates}
                recentlyProcessed={recentlyProcessed || []}
            />
        </div>
    );
}
