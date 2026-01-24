'use client';

import { useState, useTransition } from 'react';
import { verifyCandidate } from '../actions';

interface Candidate {
    id: string;
    email: string;
    full_name: string | null;
    skills: string[] | null;
    experience: any;
    education: any;
    verification_status: string;
    verification_notes: string | null;
    verified_at: string | null;
    created_at: string;
}

interface CandidatesClientProps {
    pendingCandidates: Candidate[];
    recentlyProcessed: Candidate[];
}

export default function CandidatesClient({ pendingCandidates, recentlyProcessed }: CandidatesClientProps) {
    const [pending, setPending] = useState(pendingCandidates);
    const [processed, setProcessed] = useState(recentlyProcessed);
    const [isPending, startTransition] = useTransition();
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [notes, setNotes] = useState('');
    const [activeTab, setActiveTab] = useState<'pending' | 'processed'>('pending');

    const handleVerification = async (action: 'approve' | 'reject') => {
        if (!selectedCandidate) return;

        startTransition(async () => {
            const result = await verifyCandidate(selectedCandidate.id, action, notes);
            if (result.success) {
                // Move candidate from pending to processed
                const updatedCandidate = {
                    ...selectedCandidate,
                    verification_status: action === 'approve' ? 'verified' : 'rejected',
                    verification_notes: notes,
                    verified_at: new Date().toISOString(),
                };
                setPending(prev => prev.filter(c => c.id !== selectedCandidate.id));
                setProcessed(prev => [updatedCandidate, ...prev]);
                setSelectedCandidate(null);
                setNotes('');
            }
        });
    };

    return (
        <div className="space-y-6">
            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('pending')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'pending'
                            ? 'border-violet-600 text-violet-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Pending ({pending.length})
                </button>
                <button
                    onClick={() => setActiveTab('processed')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'processed'
                            ? 'border-violet-600 text-violet-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Recently Processed ({processed.length})
                </button>
            </div>

            {/* Candidates List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                {activeTab === 'pending' ? (
                    pending.length === 0 ? (
                        <div className="p-12 text-center">
                            <span className="text-4xl mb-4 block">🎉</span>
                            <p className="text-slate-600 font-medium">All candidates verified!</p>
                            <p className="text-sm text-slate-500 mt-1">No pending verifications at the moment</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {pending.map((candidate) => (
                                <div key={candidate.id} className="p-4 hover:bg-slate-50 transition-colors">
                                    <div className="flex items-start gap-4">
                                        <div className="h-12 w-12 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-white font-semibold text-lg">
                                            {candidate.full_name?.[0]?.toUpperCase() || '?'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <p className="font-medium text-slate-900">{candidate.full_name || 'No Name'}</p>
                                                    <p className="text-sm text-slate-500">{candidate.email}</p>
                                                </div>
                                                <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                                                    Pending
                                                </span>
                                            </div>

                                            {candidate.skills && candidate.skills.length > 0 && (
                                                <div className="mt-3">
                                                    <p className="text-xs text-slate-500 mb-1">Skills</p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {candidate.skills.slice(0, 8).map((skill, i) => (
                                                            <span key={i} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                        {candidate.skills.length > 8 && (
                                                            <span className="px-2 py-0.5 text-slate-500 text-xs">
                                                                +{candidate.skills.length - 8} more
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                                                <span>Registered: {new Date(candidate.created_at).toLocaleDateString('en-GB')}</span>
                                            </div>

                                            <div className="mt-4 flex gap-2">
                                                <button
                                                    onClick={() => setSelectedCandidate(candidate)}
                                                    className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 transition-colors"
                                                >
                                                    Review Profile
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                ) : (
                    processed.length === 0 ? (
                        <div className="p-12 text-center">
                            <p className="text-slate-500">No recently processed candidates</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {processed.map((candidate) => (
                                <div key={candidate.id} className="p-4 hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center gap-4">
                                        <div className={`h-12 w-12 rounded-full bg-gradient-to-br ${candidate.verification_status === 'verified'
                                                ? 'from-emerald-500 to-green-600'
                                                : 'from-red-500 to-rose-600'
                                            } flex items-center justify-center text-white font-semibold text-lg`}>
                                            {candidate.full_name?.[0]?.toUpperCase() || '?'}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-slate-900">{candidate.full_name || 'No Name'}</p>
                                            <p className="text-sm text-slate-500">{candidate.email}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${candidate.verification_status === 'verified'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-red-100 text-red-700'
                                                }`}>
                                                {candidate.verification_status}
                                            </span>
                                            {candidate.verified_at && (
                                                <p className="text-xs text-slate-400 mt-1">
                                                    {new Date(candidate.verified_at).toLocaleDateString('en-GB')}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    {candidate.verification_notes && (
                                        <div className="mt-2 ml-16 p-2 bg-slate-50 rounded-lg">
                                            <p className="text-xs text-slate-600">{candidate.verification_notes}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>

            {/* Review Modal */}
            {selectedCandidate && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-slate-900">Review Candidate</h3>
                            <button
                                onClick={() => setSelectedCandidate(null)}
                                className="p-2 hover:bg-slate-100 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Profile Header */}
                            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
                                    {selectedCandidate.full_name?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div>
                                    <p className="text-xl font-semibold text-slate-900">{selectedCandidate.full_name || 'No Name'}</p>
                                    <p className="text-slate-500">{selectedCandidate.email}</p>
                                </div>
                            </div>

                            {/* Skills */}
                            {selectedCandidate.skills && selectedCandidate.skills.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-700 mb-2">Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedCandidate.skills.map((skill, i) => (
                                            <span key={i} className="px-3 py-1 bg-violet-100 text-violet-700 rounded-full text-sm">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Experience */}
                            {selectedCandidate.experience && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-700 mb-2">Experience</h4>
                                    <div className="p-3 bg-slate-50 rounded-xl">
                                        <pre className="text-sm text-slate-600 whitespace-pre-wrap">
                                            {JSON.stringify(selectedCandidate.experience, null, 2)}
                                        </pre>
                                    </div>
                                </div>
                            )}

                            {/* Education */}
                            {selectedCandidate.education && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-700 mb-2">Education</h4>
                                    <div className="p-3 bg-slate-50 rounded-xl">
                                        <pre className="text-sm text-slate-600 whitespace-pre-wrap">
                                            {JSON.stringify(selectedCandidate.education, null, 2)}
                                        </pre>
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            <div>
                                <h4 className="text-sm font-medium text-slate-700 mb-2">Notes (Optional)</h4>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Add notes about this verification..."
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                                    rows={3}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setSelectedCandidate(null)}
                                className="flex-1 px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleVerification('reject')}
                                disabled={isPending}
                                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                                {isPending ? 'Processing...' : '❌ Reject'}
                            </button>
                            <button
                                onClick={() => handleVerification('approve')}
                                disabled={isPending}
                                className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
                            >
                                {isPending ? 'Processing...' : '✅ Approve'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
