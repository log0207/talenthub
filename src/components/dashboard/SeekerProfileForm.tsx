'use client';

import { useState } from 'react';
import { updateSeekerProfile } from '@/app/dashboard/actions';

interface ProfileData {
    headline?: string;
    bio?: string;
    phone?: string;
    location?: string;
    experience_years?: number;
    current_company?: string;
    current_role?: string;
    expected_salary?: number;
    notice_period?: string;
    resume_url?: string;
    skills?: string[];
    portfolio_url?: string;
    linkedin_url?: string;
    github_url?: string;
    preferred_locations?: string[];
    job_types?: string[];
}

export function SeekerProfileForm({ initialData }: { initialData?: ProfileData }) {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        setMessage(null);

        const result = await updateSeekerProfile(formData);

        if (result.error) {
            setMessage('Error: ' + result.error);
        } else {
            setMessage('Profile saved successfully!');
        }
        setIsLoading(false);
    }

    return (
        <form action={handleSubmit} className="space-y-6">
            {message && (
                <div className={`p-3 rounded-xl text-sm ${message.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                    {message}
                </div>
            )}

            {/* Basic Info */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-900">Basic Information</h3>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Professional Headline</label>
                    <input
                        type="text"
                        name="headline"
                        defaultValue={initialData?.headline}
                        placeholder="e.g. Senior Frontend Developer"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Bio</label>
                    <textarea
                        name="bio"
                        rows={3}
                        defaultValue={initialData?.bio}
                        placeholder="Tell recruiters about yourself..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                        <input
                            type="tel"
                            name="phone"
                            defaultValue={initialData?.phone}
                            placeholder="+91 9876543210"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                        <input
                            type="text"
                            name="location"
                            defaultValue={initialData?.location}
                            placeholder="e.g. Mumbai, India"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                </div>
            </div>

            {/* Experience */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-900">Work Experience</h3>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Years of Experience</label>
                        <input
                            type="number"
                            name="experience_years"
                            defaultValue={initialData?.experience_years}
                            min="0"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Notice Period</label>
                        <select
                            name="notice_period"
                            defaultValue={initialData?.notice_period}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        >
                            <option value="">Select...</option>
                            <option value="immediate">Immediate</option>
                            <option value="15_days">15 Days</option>
                            <option value="30_days">30 Days</option>
                            <option value="60_days">60 Days</option>
                            <option value="90_days">90 Days</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Current Company</label>
                        <input
                            type="text"
                            name="current_company"
                            defaultValue={initialData?.current_company}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Current Role</label>
                        <input
                            type="text"
                            name="current_role"
                            defaultValue={initialData?.current_role}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Expected Salary (₹/year)</label>
                    <input
                        type="number"
                        name="expected_salary"
                        defaultValue={initialData?.expected_salary}
                        placeholder="e.g. 1200000"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                    />
                </div>
            </div>

            {/* Skills & Links */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-900">Skills & Links</h3>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Skills</label>
                    <input
                        type="text"
                        name="skills"
                        defaultValue={initialData?.skills?.join(', ')}
                        placeholder="React, Node.js, TypeScript"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                    />
                    <p className="text-xs text-slate-400 mt-1">Separate with commas</p>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Resume URL</label>
                    <input
                        type="url"
                        name="resume_url"
                        defaultValue={initialData?.resume_url}
                        placeholder="https://drive.google.com/..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                    />
                </div>

                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn</label>
                        <input
                            type="url"
                            name="linkedin_url"
                            defaultValue={initialData?.linkedin_url}
                            placeholder="URL"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">GitHub</label>
                        <input
                            type="url"
                            name="github_url"
                            defaultValue={initialData?.github_url}
                            placeholder="URL"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Portfolio</label>
                        <input
                            type="url"
                            name="portfolio_url"
                            defaultValue={initialData?.portfolio_url}
                            placeholder="URL"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                        />
                    </div>
                </div>
            </div>

            {/* Preferences */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-900">Job Preferences</h3>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Preferred Locations</label>
                    <input
                        type="text"
                        name="preferred_locations"
                        defaultValue={initialData?.preferred_locations?.join(', ')}
                        placeholder="Mumbai, Bangalore, Remote"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-violet-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Job Types</label>
                    <div className="flex flex-wrap gap-3">
                        {['full-time', 'part-time', 'contract', 'internship'].map((type) => (
                            <label key={type} className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="job_types"
                                    value={type}
                                    defaultChecked={initialData?.job_types?.includes(type)}
                                    className="rounded border-slate-300"
                                />
                                <span className="text-sm text-slate-700 capitalize">{type}</span>
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 disabled:opacity-50"
            >
                {isLoading ? 'Saving...' : 'Save Profile'}
            </button>
        </form>
    );
}
