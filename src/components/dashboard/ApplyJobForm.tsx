'use client';

import { useState } from 'react';
import { applyToJob } from '@/app/dashboard/seeker/jobs/actions';

interface ApplyJobFormProps {
    jobId: string;
    applicationLimit: number;
    applicationsUsed: number;
}

export function ApplyJobForm({ jobId, applicationLimit, applicationsUsed }: ApplyJobFormProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        setError(null);

        try {
            const result = await applyToJob(formData);
            if (result?.error) {
                setError(result.error);
                setIsLoading(false);
            }
            // On success, the server action redirects, so we don't need to do anything
        } catch (e) {
            setError('Something went wrong. Please try again.');
            setIsLoading(false);
        }
    }

    return (
        <form action={handleSubmit} className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="font-semibold text-slate-900">Apply to this position</h2>

            {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm">
                    {error}
                </div>
            )}

            <input type="hidden" name="jobId" value={jobId} />

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Cover Letter (optional)
                </label>
                <textarea
                    name="cover_letter"
                    rows={5}
                    placeholder="Tell the recruiter why you're a great fit for this role..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 resize-none"
                />
            </div>

            <div className="flex items-center justify-between pt-2">
                <p className="text-sm text-slate-500">
                    Applications: {applicationsUsed}/{applicationLimit === -1 ? '∞' : applicationLimit}
                </p>
                <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoading ? 'Submitting...' : 'Submit Application'}
                </button>
            </div>
        </form>
    );
}
