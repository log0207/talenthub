'use client';

import { useFormState } from 'react-dom';
import Link from 'next/link';
import { updateJob } from '@/app/dashboard/recruiter/jobs/actions';

interface EditJobFormProps {
    job: {
        id: string;
        title: string;
        location: string;
        job_type: string;
        salary_min: number | string;
        salary_max: number | string;
        description: string;
        skills: string;
    };
}

const initialState = {
    error: '',
};

export function EditJobForm({ job }: EditJobFormProps) {
    const [state, formAction] = useFormState(updateJob, initialState);

    return (
        <form action={formAction} className="space-y-5">
            <input type="hidden" name="jobId" value={job.id} />

            {state?.error && (
                <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm">
                    {state.error}
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Title *</label>
                <input
                    type="text"
                    name="title"
                    required
                    defaultValue={job.title}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Location</label>
                    <input
                        type="text"
                        name="location"
                        defaultValue={job.location || ''}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Type</label>
                    <select
                        name="job_type"
                        defaultValue={job.job_type || 'full-time'}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                    >
                        <option value="full-time">Full-time</option>
                        <option value="part-time">Part-time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Min Salary (₹/year)</label>
                    <input
                        type="number"
                        name="salary_min"
                        defaultValue={job.salary_min || ''}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Max Salary (₹/year)</label>
                    <input
                        type="number"
                        name="salary_max"
                        defaultValue={job.salary_max || ''}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Description *</label>
                <textarea
                    name="description"
                    required
                    rows={5}
                    defaultValue={job.description}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all resize-none"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Required Skills</label>
                <input
                    type="text"
                    name="skills"
                    defaultValue={job.skills}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                />
                <p className="text-xs text-slate-400 mt-1">Separate skills with commas</p>
            </div>

            <div className="flex gap-3 pt-4">
                <button
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-all"
                >
                    Save Changes
                </button>
                <Link
                    href="/dashboard/recruiter/jobs"
                    className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-all text-center"
                >
                    Cancel
                </Link>
            </div>
        </form>
    );
}
