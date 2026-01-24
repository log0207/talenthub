'use client';

import { useState, useTransition } from 'react';
import { respondToRecommendation } from '../actions';

interface Recommendation {
    id: string;
    status: string;
    recommendation_type: string;
    priority: string;
    notes: string | null;
    created_at: string;
    candidate: {
        id: string;
        full_name: string | null;
        email: string;
        skills: string[] | null;
    };
    job: {
        id: string;
        title: string;
        location: string | null;
        salary_min: number | null;
        salary_max: number | null;
    } | null;
    skill_match: {
        match_score: number;
        matched_skills: string[];
    } | null;
    recommended_by_user: {
        id: string;
        full_name: string | null;
    } | null;
}

interface RequestsClientProps {
    recommendations: Recommendation[];
}

export default function RequestsClient({ recommendations }: RequestsClientProps) {
    const [items, setItems] = useState(recommendations);
    const [isPending, startTransition] = useTransition();
    const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
    const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'declined'>('pending');

    const handleResponse = async (recommendationId: string, response: 'accepted' | 'declined') => {
        startTransition(async () => {
            const result = await respondToRecommendation(recommendationId, response);
            if (result.success) {
                setItems(prev => prev.map(r =>
                    r.id === recommendationId ? { ...r, status: response } : r
                ));
                setSelectedRec(null);
            }
        });
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high': return 'bg-red-100 text-red-700';
            case 'medium': return 'bg-amber-100 text-amber-700';
            case 'low': return 'bg-slate-100 text-slate-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    const filteredItems = items.filter(r => r.status === activeTab);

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
                    Pending ({items.filter(r => r.status === 'pending').length})
                </button>
                <button
                    onClick={() => setActiveTab('accepted')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'accepted'
                            ? 'border-violet-600 text-violet-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Accepted ({items.filter(r => r.status === 'accepted').length})
                </button>
                <button
                    onClick={() => setActiveTab('declined')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'declined'
                            ? 'border-violet-600 text-violet-600'
                            : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Declined ({items.filter(r => r.status === 'declined').length})
                </button>
            </div>

            {/* Recommendations List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                {filteredItems.length === 0 ? (
                    <div className="p-12 text-center">
                        <span className="text-4xl mb-4 block">
                            {activeTab === 'pending' ? '📭' : activeTab === 'accepted' ? '✅' : '❌'}
                        </span>
                        <p className="text-slate-600 font-medium">No {activeTab} recommendations</p>
                        <p className="text-sm text-slate-500 mt-1">
                            {activeTab === 'pending'
                                ? 'New recommendations from our HR team will appear here'
                                : `You haven't ${activeTab} any recommendations yet`}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {filteredItems.map((rec) => (
                            <div key={rec.id} className="p-4 hover:bg-slate-50 transition-colors">
                                <div className="flex items-start gap-4">
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                                        {rec.candidate.full_name?.[0]?.toUpperCase() || '?'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <p className="font-medium text-slate-900">{rec.candidate.full_name || 'Unknown'}</p>
                                                <p className="text-sm text-slate-500">{rec.candidate.email}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {rec.skill_match && (
                                                    <span className="px-3 py-1 rounded-full text-sm font-bold bg-cyan-100 text-cyan-700">
                                                        {rec.skill_match.match_score}% match
                                                    </span>
                                                )}
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getPriorityColor(rec.priority)}`}>
                                                    {rec.priority}
                                                </span>
                                            </div>
                                        </div>

                                        {rec.job && (
                                            <div className="mt-2 p-2 bg-slate-50 rounded-lg inline-block">
                                                <p className="text-xs text-slate-500">For position:</p>
                                                <p className="text-sm font-medium text-slate-800">{rec.job.title}</p>
                                            </div>
                                        )}

                                        {rec.skill_match?.matched_skills && rec.skill_match.matched_skills.length > 0 && (
                                            <div className="mt-3">
                                                <div className="flex flex-wrap gap-1">
                                                    {rec.skill_match.matched_skills.slice(0, 6).map((skill, i) => (
                                                        <span key={i} className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs">
                                                            {skill}
                                                        </span>
                                                    ))}
                                                    {rec.skill_match.matched_skills.length > 6 && (
                                                        <span className="text-xs text-slate-500">
                                                            +{rec.skill_match.matched_skills.length - 6} more
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                                            <span>Recommended by: {rec.recommended_by_user?.full_name || 'HR Team'}</span>
                                            <span>•</span>
                                            <span>{new Date(rec.created_at).toLocaleDateString('en-GB')}</span>
                                        </div>

                                        {activeTab === 'pending' && (
                                            <div className="mt-4 flex gap-2">
                                                <button
                                                    onClick={() => setSelectedRec(rec)}
                                                    className="px-4 py-2 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 transition-colors"
                                                >
                                                    View Details
                                                </button>
                                                <button
                                                    onClick={() => handleResponse(rec.id, 'accepted')}
                                                    disabled={isPending}
                                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50"
                                                >
                                                    ✅ Accept
                                                </button>
                                                <button
                                                    onClick={() => handleResponse(rec.id, 'declined')}
                                                    disabled={isPending}
                                                    className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                                                >
                                                    ❌ Decline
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

            {/* Detail Modal */}
            {selectedRec && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold text-slate-900">Candidate Details</h3>
                            <button
                                onClick={() => setSelectedRec(null)}
                                className="p-2 hover:bg-slate-100 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Candidate Header */}
                            <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-2xl">
                                    {selectedRec.candidate.full_name?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div className="flex-1">
                                    <p className="text-xl font-semibold text-slate-900">{selectedRec.candidate.full_name}</p>
                                    <p className="text-slate-500">{selectedRec.candidate.email}</p>
                                </div>
                                {selectedRec.skill_match && (
                                    <div className="text-center">
                                        <p className="text-3xl font-bold text-cyan-600">{selectedRec.skill_match.match_score}%</p>
                                        <p className="text-xs text-slate-500">Match Score</p>
                                    </div>
                                )}
                            </div>

                            {/* Job Info */}
                            {selectedRec.job && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-700 mb-2">Position</h4>
                                    <div className="p-4 bg-cyan-50 rounded-xl">
                                        <p className="font-medium text-slate-900">{selectedRec.job.title}</p>
                                        {selectedRec.job.location && (
                                            <p className="text-sm text-slate-500 mt-1">📍 {selectedRec.job.location}</p>
                                        )}
                                        {(selectedRec.job.salary_min || selectedRec.job.salary_max) && (
                                            <p className="text-sm text-slate-500 mt-1">
                                                💰 ₹{selectedRec.job.salary_min?.toLocaleString() || '0'} - ₹{selectedRec.job.salary_max?.toLocaleString() || 'Open'}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Skills */}
                            {selectedRec.candidate.skills && selectedRec.candidate.skills.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-700 mb-2">Candidate Skills</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedRec.candidate.skills.map((skill, i) => {
                                            const isMatched = selectedRec.skill_match?.matched_skills.map(s => s.toLowerCase()).includes(skill.toLowerCase());
                                            return (
                                                <span
                                                    key={i}
                                                    className={`px-3 py-1 rounded-full text-sm ${isMatched
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                >
                                                    {isMatched && '✓ '}{skill}
                                                </span>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            {selectedRec.notes && (
                                <div>
                                    <h4 className="text-sm font-medium text-slate-700 mb-2">HR Notes</h4>
                                    <p className="p-4 bg-slate-50 rounded-xl text-slate-600">{selectedRec.notes}</p>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setSelectedRec(null)}
                                className="flex-1 px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => handleResponse(selectedRec.id, 'declined')}
                                disabled={isPending}
                                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                                ❌ Decline
                            </button>
                            <button
                                onClick={() => handleResponse(selectedRec.id, 'accepted')}
                                disabled={isPending}
                                className="flex-1 px-4 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50"
                            >
                                ✅ Accept
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
