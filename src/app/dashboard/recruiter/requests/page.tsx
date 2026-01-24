import { getTenantRecommendations } from '../actions';
import RequestsClient from '@/app/dashboard/recruiter/requests/RequestsClient';
import Link from 'next/link';

export default async function RequestsPage() {
    const { recommendations, error, tenantId } = await getTenantRecommendations();

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading recommendations: {error}</p>
                </div>
            </div>
        );
    }

    const pendingCount = recommendations.filter(r => r.status === 'pending').length;
    const acceptedCount = recommendations.filter(r => r.status === 'accepted').length;
    const declinedCount = recommendations.filter(r => r.status === 'declined').length;

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                        <Link href="/dashboard/recruiter" className="hover:text-violet-600">Company</Link>
                        <span>/</span>
                        <span>Candidate Requests</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Candidate Requests 📨</h1>
                    <p className="text-slate-500 mt-1">Review candidates recommended by TalentHub</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-amber-600">{pendingCount}</p>
                    <p className="text-sm text-slate-500">Pending Review</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white text-lg">
                        ⏳
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{pendingCount}</p>
                    <p className="text-sm text-slate-500">Pending</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white text-lg">
                        ✅
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{acceptedCount}</p>
                    <p className="text-sm text-slate-500">Accepted</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-white text-lg">
                        ❌
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{declinedCount}</p>
                    <p className="text-sm text-slate-500">Declined</p>
                </div>
            </div>

            {/* Alert for pending */}
            {pendingCount > 0 && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
                    <div className="flex items-start gap-3">
                        <span className="text-lg">📨</span>
                        <div className="flex-1">
                            <p className="font-medium text-amber-800">New Recommendations</p>
                            <p className="text-sm text-amber-700 mt-0.5">
                                You have {pendingCount} candidate recommendation(s) from our HR team
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Client Component */}
            <RequestsClient recommendations={recommendations} />
        </div>
    );
}
