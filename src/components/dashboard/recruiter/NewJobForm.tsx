'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { createJob } from '@/app/dashboard/recruiter/jobs/actions';
import {
    Briefcase,
    MapPin,
    DollarSign,
    FileText,
    Zap,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

const initialState = {
    error: '',
};

export function NewJobForm() {
    const [state, formAction, isPending] = useActionState(createJob, initialState);

    return (
        <form action={formAction} className="space-y-8">
            {state?.error && (
                <div className="p-4 rounded-xl bg-red-50 text-red-600 border border-red-200 text-sm flex items-center gap-2 animate-in slide-in-from-top-2">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    {state.error}
                </div>
            )}

            <div className="space-y-6">
                {/* Basic Info Section */}
                <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
                        Basic Information
                    </h3>
                    <div className="grid gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Job Title <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <Briefcase className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    placeholder="e.g. Senior Product Designer"
                                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Location</label>
                                <div className="relative">
                                    <MapPin className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <input
                                        type="text"
                                        name="location"
                                        placeholder="e.g. San Francisco, CA (Remote)"
                                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Employment Type</label>
                                <div className="relative bg-slate-50/50 rounded-xl border border-slate-200">
                                    <select
                                        name="job_type"
                                        className="w-full px-4 py-3 rounded-xl bg-transparent border-none text-slate-900 focus:ring-2 focus:ring-indigo-500/20 transition-all font-medium appearance-none"
                                    >
                                        <option value="full-time">Full-time</option>
                                        <option value="part-time">Part-time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                        <option value="freelance">Freelance</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Compensation & Details Section */}
                <div>
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2 mt-2">
                        Details & Compensation
                    </h3>
                    <div className="grid gap-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Min Salary (Annual)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">₹</span>
                                    <input
                                        type="number"
                                        name="salary_min"
                                        placeholder="e.g. 1200000"
                                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Max Salary (Annual)</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-semibold text-sm">₹</span>
                                    <input
                                        type="number"
                                        name="salary_max"
                                        placeholder="e.g. 2400000"
                                        className="w-full pl-8 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Required Skills</label>
                            <div className="relative">
                                <Zap className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-500" />
                                <input
                                    type="text"
                                    name="skills"
                                    placeholder="e.g. React, Node.js, AWS (comma separated)"
                                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                />
                            </div>
                            <p className="text-xs text-slate-500">Skills help match your job with the right candidates.</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700">Job Description <span className="text-red-500">*</span></label>
                            <div className="relative">
                                <textarea
                                    name="description"
                                    required
                                    rows={8}
                                    placeholder="Describe the role, responsibilities, and requirements in detail..."
                                    className="w-full p-4 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y font-medium leading-relaxed"
                                />
                                <div className="absolute right-3 bottom-3 p-2 bg-white rounded-lg border border-slate-100 shadow-sm pointer-events-none">
                                    <FileText className="w-4 h-4 text-slate-400" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4 pt-6 mt-6 border-t border-slate-100">
                <Link
                    href="/dashboard/recruiter/jobs"
                    className="px-6 py-3 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 hover:text-slate-900 transition-all"
                >
                    Cancel
                </Link>
                <div className="flex-1"></div>
                <button
                    type="submit"
                    disabled={isPending}
                    className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isPending ? (
                        <>Posting...</>
                    ) : (
                        <>
                            Post Job <CheckCircle2 className="w-5 h-5" />
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
