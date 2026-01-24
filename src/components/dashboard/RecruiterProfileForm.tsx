'use client';

import { useState } from 'react';
import { updateRecruiterProfile } from '@/app/dashboard/actions';

interface ProfileData {
    company_name?: string;
    description?: string;
    website?: string;
    industry?: string;
    company_size?: string;
    founded_year?: number;
    headquarters?: string;
    company_type?: string;
    linkedin_url?: string;
    about?: string;
    benefits?: string[];
    contact_email?: string;
    contact_phone?: string;
    hr_name?: string;
    hr_email?: string;
    hr_phone?: string;
}

export function RecruiterProfileForm({ initialData }: { initialData?: ProfileData }) {
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        setIsLoading(true);
        setMessage(null);

        const result = await updateRecruiterProfile(formData);

        if (result.error) {
            setMessage('Error: ' + result.error);
        } else {
            setMessage('Company profile saved!');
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

            {/* Company Info */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-900">Company Information</h3>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Company Name *</label>
                    <input
                        type="text"
                        name="company_name"
                        required
                        defaultValue={initialData?.company_name}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                    <textarea
                        name="description"
                        rows={2}
                        defaultValue={initialData?.description}
                        placeholder="Short tagline..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">About</label>
                    <textarea
                        name="about"
                        rows={4}
                        defaultValue={initialData?.about}
                        placeholder="Tell candidates about your company culture, mission, etc..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Website</label>
                        <input
                            type="url"
                            name="website"
                            defaultValue={initialData?.website}
                            placeholder="https://..."
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">LinkedIn</label>
                        <input
                            type="url"
                            name="linkedin_url"
                            defaultValue={initialData?.linkedin_url}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>
            </div>

            {/* Company Details */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-900">Company Details</h3>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                        <select
                            name="industry"
                            defaultValue={initialData?.industry}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">Select...</option>
                            <option value="technology">Technology</option>
                            <option value="finance">Finance</option>
                            <option value="healthcare">Healthcare</option>
                            <option value="education">Education</option>
                            <option value="retail">Retail</option>
                            <option value="manufacturing">Manufacturing</option>
                            <option value="consulting">Consulting</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Company Size</label>
                        <select
                            name="company_size"
                            defaultValue={initialData?.company_size}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="">Select...</option>
                            <option value="1-10">1-10 employees</option>
                            <option value="11-50">11-50 employees</option>
                            <option value="51-200">51-200 employees</option>
                            <option value="201-500">201-500 employees</option>
                            <option value="501-1000">501-1000 employees</option>
                            <option value="1000+">1000+ employees</option>
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Founded Year</label>
                        <input
                            type="number"
                            name="founded_year"
                            defaultValue={initialData?.founded_year}
                            min="1900"
                            max="2026"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Headquarters</label>
                        <input
                            type="text"
                            name="headquarters"
                            defaultValue={initialData?.headquarters}
                            placeholder="e.g. Mumbai, India"
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Company Type</label>
                    <select
                        name="company_type"
                        defaultValue={initialData?.company_type}
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="">Select...</option>
                        <option value="private">Private</option>
                        <option value="public">Public</option>
                        <option value="startup">Startup</option>
                        <option value="nonprofit">Non-profit</option>
                        <option value="government">Government</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Benefits</label>
                    <input
                        type="text"
                        name="benefits"
                        defaultValue={initialData?.benefits?.join(', ')}
                        placeholder="Health insurance, Remote work, Stock options..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                    />
                    <p className="text-xs text-slate-400 mt-1">Separate with commas</p>
                </div>
            </div>

            {/* Contact Info */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
                <h3 className="font-semibold text-slate-900">Contact Information</h3>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                        <input
                            type="email"
                            name="contact_email"
                            defaultValue={initialData?.contact_email}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone</label>
                        <input
                            type="tel"
                            name="contact_phone"
                            defaultValue={initialData?.contact_phone}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                <h4 className="font-medium text-slate-700 text-sm pt-2">HR Contact (for direct candidate contact)</h4>
                <div className="grid grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">HR Name</label>
                        <input
                            type="text"
                            name="hr_name"
                            defaultValue={initialData?.hr_name}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">HR Email</label>
                        <input
                            type="email"
                            name="hr_email"
                            defaultValue={initialData?.hr_email}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">HR Phone</label>
                        <input
                            type="tel"
                            name="hr_phone"
                            defaultValue={initialData?.hr_phone}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-900 focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
            >
                {isLoading ? 'Saving...' : 'Save Company Profile'}
            </button>
        </form>
    );
}
