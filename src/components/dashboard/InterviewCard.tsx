'use client';

import { useState } from 'react';
import Link from 'next/link';
import { deleteInterview, rescheduleInterview } from '@/app/dashboard/hr/interviews/actions';

interface Interview {
    id: string;
    title: string;
    scheduledAt: string;
    duration: number;
    status: string;
    meetingLink: string;
    externalLink?: string;
    partnerName: string;
    role: 'recruiter' | 'seeker';
}

export default function InterviewCard({ interview }: { interview: Interview }) {
    const [showReschedule, setShowReschedule] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [error, setError] = useState('');

    const isRecruiter = interview.role === 'recruiter';
    const isPast = new Date(interview.scheduledAt) < new Date();

    async function handleDelete() {
        if (!confirm('Are you sure you want to delete this interview?')) return;

        setIsDeleting(true);
        setError('');

        const result = await deleteInterview(interview.id);

        if (result.error) {
            setError(result.error);
            setIsDeleting(false);
        }
    }

    async function handleReschedule(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setError('');

        const formData = new FormData(e.currentTarget);
        formData.append('interviewId', interview.id);

        const result = await rescheduleInterview(formData);

        if (result.error) {
            setError(result.error);
        } else {
            setShowReschedule(false);
        }
    }

    return (
        <div className="p-4 md:p-5 bg-white rounded-2xl border border-slate-200 hover:shadow-md transition-all">
            {/* Main content - stacks on mobile */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">{interview.title}</h3>
                        {interview.status === 'rescheduled' && (
                            <span className="px-2 py-0.5 text-xs bg-amber-100 text-amber-700 rounded-full">
                                Rescheduled
                            </span>
                        )}
                        {isPast && (
                            <span className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded-full">
                                Past
                            </span>
                        )}
                    </div>
                    <p className="text-slate-500 text-sm">with {interview.partnerName}</p>
                    <div className="flex flex-wrap gap-2 md:gap-4 mt-2 text-sm">
                        <span className="text-violet-600 font-medium">
                            📅 {new Date(interview.scheduledAt).toLocaleDateString('en-GB')}
                        </span>
                        <span className="text-slate-500">
                            ⏰ {new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="text-slate-500">
                            ⏱️ {interview.duration}m
                        </span>
                    </div>
                </div>

                {/* Action buttons - wrap on mobile */}
                <div className="flex flex-wrap items-center gap-2">
                    {!isPast && (
                        <Link
                            href={interview.meetingLink}
                            className="px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-medium hover:bg-violet-700 transition-colors"
                        >
                            Join
                        </Link>
                    )}

                    {isRecruiter && !isPast && (
                        <>
                            <button
                                onClick={() => setShowReschedule(!showReschedule)}
                                className="px-3 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 transition-colors"
                            >
                                Reschedule
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="px-3 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
                            >
                                {isDeleting ? '...' : 'Delete'}
                            </button>
                        </>
                    )}

                    {interview.externalLink && (
                        <a
                            href={interview.externalLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm hover:bg-slate-50"
                            title="Open in new tab"
                        >
                            ↗
                        </a>
                    )}
                </div>
            </div>

            {error && (
                <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                    {error}
                </div>
            )}

            {showReschedule && (
                <form onSubmit={handleReschedule} className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <h4 className="font-medium text-slate-900 mb-3">Reschedule Interview</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                            type="date"
                            name="date"
                            required
                            min={new Date().toISOString().split('T')[0]}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                        />
                        <input
                            type="time"
                            name="time"
                            required
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900"
                        />
                    </div>
                    <div className="flex gap-2 mt-3">
                        <button
                            type="submit"
                            className="flex-1 sm:flex-none px-4 py-2 bg-violet-600 text-white rounded-lg font-medium hover:bg-violet-700"
                        >
                            Confirm
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowReschedule(false)}
                            className="flex-1 sm:flex-none px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-white"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
}
