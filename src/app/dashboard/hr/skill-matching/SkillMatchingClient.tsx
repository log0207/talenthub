'use client';

import { useState, useTransition } from 'react';
import { saveSkillMatch, createRecommendation, updateMatchStatus } from '../actions';

interface PotentialMatch {
    candidate_id: string;
    job_id: string;
    match_score: number;
    matched_skills: string[];
    missing_skills: string[];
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
        tenant_id: string;
    };
}

interface ExistingMatch {
    id: string;
    candidate_id: string;
    job_id: string;
    match_score: number;
    matched_skills: string[];
    status: string;
    candidate: any;
    job: any;
}

interface SkillMatchingClientProps {
    potentialMatches: PotentialMatch[];
    existingMatches: ExistingMatch[];
    activeJobs: Array<{ id: string; title: string; tenant: { name: string } | { name: string }[] | null }>;
    tenants: Array<{ id: string; name: string }>;
}

export default function SkillMatchingClient({
    potentialMatches,
    existingMatches,
    activeJobs,
    tenants
}: SkillMatchingClientProps) {
    const [isPending, startTransition] = useTransition();
    const [activeTab, setActiveTab] = useState<'potential' | 'saved' | 'recommended'>('potential');
    const [selectedMatch, setSelectedMatch] = useState<PotentialMatch | null>(null);
    const [notes, setNotes] = useState('');
    const [jobFilter, setJobFilter] = useState('');
    const [minScore, setMinScore] = useState(0);

    // Filter potential matches
    const filteredMatches = potentialMatches.filter(match => {
        if (jobFilter && match.job_id !== jobFilter) return false;
        if (match.match_score < minScore) return false;
        // Exclude already saved matches
        const isSaved = existingMatches.some(
            em => em.candidate_id === match.candidate_id && em.job_id === match.job_id
        );
        return !isSaved;
    });

    const handleSaveMatch = async (match: PotentialMatch) => {
        startTransition(async () => {
            const result = await saveSkillMatch({
                candidate_id: match.candidate_id,
                job_id: match.job_id,
                match_score: match.match_score,
                matched_skills: match.matched_skills,
                missing_skills: match.missing_skills,
                notes,
            });
            if (result.success) {
                setSelectedMatch(null);
                setNotes('');
                window.location.reload();
            }
        });
    };

    const handleRecommend = async (matchId: string, match: ExistingMatch) => {
        startTransition(async () => {
            // Update match status
            await updateMatchStatus(matchId, 'recommended');

            // Create recommendation
            await createRecommendation({
                candidate_id: match.candidate_id,
                job_id: match.job_id,
                tenant_id: match.job?.tenant_id,
                skill_match_id: matchId,
                recommendation_type: 'skill_match',
                priority: match.match_score >= 80 ? 'high' : match.match_score >= 50 ? 'medium' : 'low',
                notes: `Skill match score: ${match.match_score}%`,
            });

            window.location.reload();
        });
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-emerald-600 bg-emerald-100';
        if (score >= 60) return 'text-cyan-600 bg-cyan-100';
        if (score >= 40) return 'text-amber-600 bg-amber-100';
        return 'text-red-600 bg-red-100';
    };

    const savedMatches = existingMatches.filter(m => m.status === 'pending');
    const recommendedMatches = existingMatches.filter(m => ['recommended', 'accepted', 'rejected'].includes(m.status));

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[200px]">
                        <label className="block text-xs text-slate-500 mb-1">Filter by Job</label>
                        <select
                            value={jobFilter}
                            onChange={(e) => setJobFilter(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        >
                            <option value="">All Jobs</option>
                            {activeJobs.map(job => {
                                const tenantName = job.tenant
                                    ? (Array.isArray(job.tenant) ? job.tenant[0]?.name : job.tenant.name)
                                    : null;
                                return (
                                    <option key={job.id} value={job.id}>
                                        {job.title} {tenantName ? `(${tenantName})` : ''}
                                    </option>
                                );
                            })}
                        </select>
                    </div>
                    <div className="w-40">
                        <label className="block text-xs text-slate-500 mb-1">Min Score: {minScore}%</label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={minScore}
                            onChange={(e) => setMinScore(parseInt(e.target.value))}
                            className="w-full"
                        />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('potential')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'potential'
                        ? 'border-violet-600 text-violet-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Potential ({filteredMatches.length})
                </button>
                <button
                    onClick={() => setActiveTab('saved')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'saved'
                        ? 'border-violet-600 text-violet-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Saved ({savedMatches.length})
                </button>
                <button
                    onClick={() => setActiveTab('recommended')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${activeTab === 'recommended'
                        ? 'border-violet-600 text-violet-600'
                        : 'border-transparent text-slate-500 hover:text-slate-700'
                        }`}
                >
                    Recommended ({recommendedMatches.length})
                </button>
            </div>

            {/* Matches Grid */}
            <div className="grid md:grid-cols-2 gap-4">
                {activeTab === 'potential' && (
                    filteredMatches.length === 0 ? (
                        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-12 text-center">
                            <span className="text-4xl mb-4 block">🔍</span>
                            <p className="text-slate-600 font-medium">No new matches found</p>
                            <p className="text-sm text-slate-500 mt-1">Try adjusting filters or wait for new candidates/jobs</p>
                        </div>
                    ) : (
                        filteredMatches.map((match, i) => (
                            <MatchCard
                                key={`${match.candidate_id}-${match.job_id}`}
                                match={match}
                                getScoreColor={getScoreColor}
                                onSave={() => setSelectedMatch(match)}
                                isPending={isPending}
                            />
                        ))
                    )
                )}

                {activeTab === 'saved' && (
                    savedMatches.length === 0 ? (
                        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-12 text-center">
                            <p className="text-slate-500">No saved matches yet</p>
                        </div>
                    ) : (
                        savedMatches.map((match) => (
                            <div key={match.id} className="bg-white rounded-2xl border border-slate-200 p-4">
                                <div className="flex items-start justify-between gap-4 mb-3">
                                    <div>
                                        <p className="font-medium text-slate-900">{match.candidate?.full_name}</p>
                                        <p className="text-sm text-slate-500">{match.candidate?.email}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm font-bold ${getScoreColor(match.match_score)}`}>
                                        {match.match_score}%
                                    </span>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-xl mb-3">
                                    <p className="text-xs text-slate-500 mb-1">Job</p>
                                    <p className="font-medium text-slate-800">{match.job?.title}</p>
                                </div>
                                <button
                                    onClick={() => handleRecommend(match.id, match)}
                                    disabled={isPending}
                                    className="w-full px-4 py-2 bg-amber-600 text-white rounded-xl text-sm font-medium hover:bg-amber-700 transition-colors disabled:opacity-50"
                                >
                                    📨 Recommend to Tenant
                                </button>
                            </div>
                        ))
                    )
                )}

                {activeTab === 'recommended' && (
                    recommendedMatches.length === 0 ? (
                        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-12 text-center">
                            <p className="text-slate-500">No recommendations sent yet</p>
                        </div>
                    ) : (
                        recommendedMatches.map((match) => (
                            <div key={match.id} className="bg-white rounded-2xl border border-slate-200 p-4">
                                <div className="flex items-start justify-between gap-4 mb-3">
                                    <div>
                                        <p className="font-medium text-slate-900">{match.candidate?.full_name}</p>
                                        <p className="text-sm text-slate-500">{match.candidate?.email}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${match.status === 'accepted' ? 'bg-emerald-100 text-emerald-700' :
                                        match.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                            'bg-amber-100 text-amber-700'
                                        }`}>
                                        {match.status}
                                    </span>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-xl">
                                    <p className="text-xs text-slate-500 mb-1">Job</p>
                                    <p className="font-medium text-slate-800">{match.job?.title}</p>
                                    <p className="text-xs text-slate-500 mt-2">Match Score: {match.match_score}%</p>
                                </div>
                            </div>
                        ))
                    )
                )}
            </div>

            {/* Save Match Modal */}
            {selectedMatch && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-lg w-full mx-4">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Save Skill Match</h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                                <div>
                                    <p className="font-medium text-slate-900">{selectedMatch.candidate.full_name}</p>
                                    <p className="text-sm text-slate-500">→ {selectedMatch.job.title}</p>
                                </div>
                                <span className={`px-4 py-2 rounded-xl text-lg font-bold ${getScoreColor(selectedMatch.match_score)}`}>
                                    {selectedMatch.match_score}%
                                </span>
                            </div>

                            <div>
                                <p className="text-xs text-slate-500 mb-2">Matched Skills</p>
                                <div className="flex flex-wrap gap-1">
                                    {selectedMatch.matched_skills.map((skill, i) => (
                                        <span key={i} className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded text-xs">
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {selectedMatch.missing_skills.length > 0 && (
                                <div>
                                    <p className="text-xs text-slate-500 mb-2">Missing Skills</p>
                                    <div className="flex flex-wrap gap-1">
                                        {selectedMatch.missing_skills.map((skill, i) => (
                                            <span key={i} className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs text-slate-500 mb-1">Notes</label>
                                <textarea
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Add notes about this match..."
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                                    rows={2}
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setSelectedMatch(null)}
                                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleSaveMatch(selectedMatch)}
                                disabled={isPending}
                                className="flex-1 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors disabled:opacity-50"
                            >
                                {isPending ? 'Saving...' : 'Save Match'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function MatchCard({
    match,
    getScoreColor,
    onSave,
    isPending
}: {
    match: PotentialMatch;
    getScoreColor: (score: number) => string;
    onSave: () => void;
    isPending: boolean;
}) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md transition-all">
            <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                        {match.candidate.full_name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                        <p className="font-medium text-slate-900">{match.candidate.full_name}</p>
                        <p className="text-xs text-slate-500">{match.candidate.email}</p>
                    </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${getScoreColor(match.match_score)}`}>
                    {match.match_score}%
                </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl mb-3">
                <p className="text-xs text-slate-500 mb-1">Job Match</p>
                <p className="font-medium text-slate-800">{match.job.title}</p>
                {match.job.location && (
                    <p className="text-xs text-slate-500 mt-1">📍 {match.job.location}</p>
                )}
            </div>

            <div className="mb-3">
                <p className="text-xs text-slate-500 mb-1">Matched Skills ({match.matched_skills.length})</p>
                <div className="flex flex-wrap gap-1">
                    {match.matched_skills.slice(0, 5).map((skill, i) => (
                        <span key={i} className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-xs">
                            {skill}
                        </span>
                    ))}
                    {match.matched_skills.length > 5 && (
                        <span className="px-2 py-0.5 text-slate-500 text-xs">
                            +{match.matched_skills.length - 5}
                        </span>
                    )}
                </div>
            </div>

            <button
                onClick={onSave}
                disabled={isPending}
                className="w-full px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors disabled:opacity-50"
            >
                💾 Save Match
            </button>
        </div>
    );
}
