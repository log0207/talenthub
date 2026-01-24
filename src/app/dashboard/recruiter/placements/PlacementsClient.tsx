'use client';

import { useState, useTransition } from 'react';
import { createPlacement, updatePlacementStatus } from '../actions';

interface Placement {
    id: string;
    status: string;
    start_date: string | null;
    salary_offered: number | null;
    placement_fee: number | null;
    fee_status: string;
    notes: string | null;
    created_at: string;
    candidate: {
        id: string;
        full_name: string | null;
        email: string;
    };
    job: {
        id: string;
        title: string;
        location: string | null;
    };
    placed_by_user: {
        id: string;
        full_name: string | null;
    } | null;
}

interface AcceptedCandidate {
    id: string;
    candidate: { id: string; full_name: string | null; email: string };
    job: { id: string; title: string } | null;
    skill_match_id?: string;
}

interface PlacementsClientProps {
    placements: Placement[];
    acceptedCandidates: AcceptedCandidate[];
    jobs: Array<{ id: string; title: string }>;
}

export default function PlacementsClient({ placements, acceptedCandidates, jobs }: PlacementsClientProps) {
    const [items, setItems] = useState(placements);
    const [isPending, startTransition] = useTransition();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'terminated'>('active');

    // Form state
    const [selectedCandidate, setSelectedCandidate] = useState('');
    const [selectedJob, setSelectedJob] = useState('');
    const [startDate, setStartDate] = useState('');
    const [salaryOffered, setSalaryOffered] = useState('');
    const [placementFee, setPlacementFee] = useState('');
    const [notes, setNotes] = useState('');

    const handleCreatePlacement = async () => {
        if (!selectedCandidate || !selectedJob) return;

        const accepted = acceptedCandidates.find(c => c.candidate.id === selectedCandidate);

        startTransition(async () => {
            const result = await createPlacement({
                candidate_id: selectedCandidate,
                job_id: selectedJob,
                skill_match_id: accepted?.skill_match_id,
                start_date: startDate || undefined,
                salary_offered: salaryOffered ? parseFloat(salaryOffered) : undefined,
                placement_fee: placementFee ? parseFloat(placementFee) : undefined,
                notes: notes || undefined,
            });
            if (result.success) {
                window.location.reload();
            }
        });
    };

    const handleStatusChange = async (placementId: string, status: string) => {
        startTransition(async () => {
            const result = await updatePlacementStatus(placementId, status);
            if (result.success) {
                setItems(prev => prev.map(p =>
                    p.id === placementId ? { ...p, status } : p
                ));
            }
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-emerald-100 text-emerald-700';
            case 'completed': return 'bg-blue-100 text-blue-700';
            case 'terminated': return 'bg-red-100 text-red-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    const filteredItems = items.filter(p => p.status === activeTab);

    // Filter out already placed candidates
    const placedCandidateIds = items.map(p => p.candidate.id);
    const availableCandidates = acceptedCandidates.filter(
        c => !placedCandidateIds.includes(c.candidate.id)
    );

    return (
        <div className="space-y-6">
            {/* Create Button */}
            <div className="flex justify-end">
                <button
                    onClick={() => setShowCreateModal(true)}
                    disabled={availableCandidates.length === 0}
                    className="px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <span>➕</span>
                    New Placement
                </button>
            </div>

            {availableCandidates.length > 0 && (
                <div className="p-4 bg-cyan-50 border border-cyan-200 rounded-2xl">
                    <div className="flex items-start gap-3">
                        <span className="text-lg">💡</span>
                        <div>
                            <p className="font-medium text-cyan-800">Ready to Place</p>
                            <p className="text-sm text-cyan-700 mt-0.5">
                                You have {availableCandidates.length} accepted candidate(s) ready for placement
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('active')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'active'
                            ? 'border-violet-600 text-violet-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Active ({items.filter(p => p.status === 'active').length})
                </button>
                <button
                    onClick={() => setActiveTab('completed')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'completed'
                            ? 'border-violet-600 text-violet-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Completed ({items.filter(p => p.status === 'completed').length})
                </button>
                <button
                    onClick={() => setActiveTab('terminated')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'terminated'
                            ? 'border-violet-600 text-violet-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Terminated ({items.filter(p => p.status === 'terminated').length})
                </button>
            </div>

            {/* Placements List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                {filteredItems.length === 0 ? (
                    <div className="p-12 text-center">
                        <span className="text-4xl mb-4 block">📋</span>
                        <p className="text-slate-600 font-medium">No {activeTab} placements</p>
                        <p className="text-sm text-slate-500 mt-1">
                            {activeTab === 'active'
                                ? 'Create your first placement to track hired candidates'
                                : `No ${activeTab} placements yet`}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {filteredItems.map((placement) => (
                            <div key={placement.id} className="p-4 hover:bg-slate-50 transition-colors">
                                <div className="flex items-start gap-4">
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white font-semibold text-lg">
                                        {placement.candidate.full_name?.[0]?.toUpperCase() || '?'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="font-medium text-slate-900">{placement.candidate.full_name}</p>
                                                <p className="text-sm text-slate-500">{placement.candidate.email}</p>
                                            </div>
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(placement.status)}`}>
                                                {placement.status}
                                            </span>
                                        </div>

                                        <div className="mt-2 p-2 bg-slate-50 rounded-lg inline-block">
                                            <p className="text-xs text-slate-500">Position</p>
                                            <p className="text-sm font-medium text-slate-800">{placement.job.title}</p>
                                        </div>

                                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                                            {placement.start_date && (
                                                <span>📅 Started: {new Date(placement.start_date).toLocaleDateString('en-GB')}</span>
                                            )}
                                            {placement.salary_offered && (
                                                <span>💰 Salary: ₹{placement.salary_offered.toLocaleString()}</span>
                                            )}
                                            {placement.placement_fee && (
                                                <span>🏷️ Fee: ₹{placement.placement_fee.toLocaleString()} ({placement.fee_status})</span>
                                            )}
                                        </div>

                                        {activeTab === 'active' && (
                                            <div className="mt-4 flex gap-2">
                                                <button
                                                    onClick={() => handleStatusChange(placement.id, 'completed')}
                                                    disabled={isPending}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                                                >
                                                    🏆 Mark Complete
                                                </button>
                                                <button
                                                    onClick={() => handleStatusChange(placement.id, 'terminated')}
                                                    disabled={isPending}
                                                    className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                                                >
                                                    Terminate
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">New Placement</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Candidate *</label>
                                <select
                                    value={selectedCandidate}
                                    onChange={(e) => setSelectedCandidate(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                >
                                    <option value="">Select candidate...</option>
                                    {availableCandidates.map(c => (
                                        <option key={c.candidate.id} value={c.candidate.id}>
                                            {c.candidate.full_name} ({c.candidate.email})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Position *</label>
                                <select
                                    value={selectedJob}
                                    onChange={(e) => setSelectedJob(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                >
                                    <option value="">Select job...</option>
                                    {jobs.map(job => (
                                        <option key={job.id} value={job.id}>{job.title}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Salary Offered (₹)</label>
                                    <input
                                        type="number"
                                        value={salaryOffered}
                                        onChange={(e) => setSalaryOffered(e.target.value)}
                                        placeholder="500000"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Placement Fee (₹)</label>
                                    <input
                                        type="number"
                                        value={placementFee}
                                        onChange={(e) => setPlacementFee(e.target.value)}
                                        placeholder="50000"
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Add any notes..."
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                                    rows={2}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="flex-1 px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreatePlacement}
                                disabled={isPending || !selectedCandidate || !selectedJob}
                                className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
                            >
                                {isPending ? 'Creating...' : 'Create Placement'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
