'use client';

import { useFormState } from 'react-dom';
import { scheduleInterview } from '../actions';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

// Initial state for server action
const initialState = {
    message: '',
    error: ''
};

export default function ScheduleInterviewPage() {
    const searchParams = useSearchParams();
    const candidateId = searchParams.get('candidateId');
    const seekerName = searchParams.get('name') || 'Candidate';

    // @ts-ignore - useFormState types mismatch with simple server actions nicely in all versions
    const [state, formAction] = useFormState(scheduleInterview, initialState);

    return (
        <div className="p-6 md:p-8 max-w-2xl mx-auto">
            <div className="mb-6">
                <Link href="/dashboard/recruiter/candidates" className="text-sm text-slate-500 hover:text-slate-700">
                    ← Back to Candidates
                </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-8">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Schedule Interview</h1>
                <p className="text-slate-500 mb-6">Schedule a meeting with {seekerName}</p>

                {state?.error && (
                    <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200">
                        {state.error}
                    </div>
                )}

                <form action={formAction} className="space-y-5">
                    <input type="hidden" name="candidateId" value={candidateId || ''} />

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                            <input
                                type="date"
                                name="date"
                                required
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Time</label>
                            <input
                                type="time"
                                name="time"
                                required
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Duration (mins)</label>
                            <select name="duration" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500">
                                <option value="15">15 minutes</option>
                                <option value="30" defaultValue="30">30 minutes</option>
                                <option value="45">45 minutes</option>
                                <option value="60">1 hour</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                            <select name="meetingType" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500">
                                <option value="video">Video Call (Jitsi)</option>
                                <option value="phone">Phone Call</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
                        <input
                            type="text"
                            name="title"
                            placeholder="Interview Title"
                            defaultValue={`Interview with ${seekerName}`}
                            required
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
                        <textarea
                            name="notes"
                            rows={3}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                            placeholder="Add any notes or agenda..."
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-all"
                    >
                        Schedule Meeting
                    </button>
                </form>
            </div>
        </div>
    );
}
