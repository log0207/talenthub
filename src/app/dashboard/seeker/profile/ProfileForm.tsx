'use client';

import { useState, useTransition } from 'react';
import { updateProfile, uploadResume } from './actions';
import { useRouter } from 'next/navigation';
import { SkillsInput } from '@/components/ui/SkillsInput';

interface ProfileFormProps {
    profile: any;
}

export default function ProfileForm({ profile }: ProfileFormProps) {
    const [isPending, startTransition] = useTransition();
    const router = useRouter();
    const [message, setMessage] = useState('');
    const [resumeFile, setResumeFile] = useState<File | null>(null);

    // Initial State
    const [fullName, setFullName] = useState(profile?.full_name || '');
    const [title, setTitle] = useState(profile?.title || '');
    const [bio, setBio] = useState(profile?.bio || '');
    const [skills, setSkills] = useState<string>(Array.isArray(profile?.skills) ? profile.skills.join(', ') : (profile?.skills || ''));

    // Experience & Education (Simplified JSON editor for now)
    // Ideally use a dynamic list component
    const [experience, setExperience] = useState(JSON.stringify(profile?.experience || [], null, 2));
    const [education, setEducation] = useState(JSON.stringify(profile?.education || [], null, 2));

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setResumeFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');

        const formData = new FormData();
        formData.append('fullName', fullName);
        formData.append('title', title);
        formData.append('bio', bio);

        const skillsArray = skills.split(',').map(s => s.trim()).filter(Boolean);
        formData.append('skills', JSON.stringify(skillsArray));

        // Validate JSON
        try {
            JSON.parse(experience);
            formData.append('experience', experience);
            JSON.parse(education);
            formData.append('education', education);
        } catch (err) {
            setMessage('Invalid JSON in Experience or Education fields');
            return;
        }

        startTransition(async () => {
            // Handle Resume Upload if file selected
            let resumePath = null;
            if (resumeFile) {
                // 1. Get Signed URL
                const uploadRes = await uploadResume(new FormData()); // Dummy formData, action generates path
                if (uploadRes.error) {
                    setMessage('Error preparing upload: ' + uploadRes.error);
                    return;
                }

                if (uploadRes.signedUrl) {
                    // 2. Upload to Storage
                    try {
                        const storageRes = await fetch(uploadRes.signedUrl, {
                            method: 'PUT',
                            body: resumeFile,
                            headers: {
                                'Content-Type': resumeFile.type,
                            },
                        });

                        if (!storageRes.ok) {
                            throw new Error('Upload failed');
                        }

                        // 3. Set path (we store the full path or public URL?)
                        // We store the path relative to bucket root: uploadRes.fullPath
                        // But wait, if bucket is public, we want public URL.
                        // Let's assume we store the path and use getPublicUrl later, OR store the path
                        // For now we pass the PATH as resumeUrl (to be stored in resume_url column)
                        formData.append('resumeUrl', uploadRes.fullPath!);

                    } catch (err) {
                        setMessage('Failed to upload file');
                        return;
                    }
                }
            }

            // Update Profile
            const res = await updateProfile(formData);
            if (res.error) {
                setMessage(res.error);
            } else {
                setMessage('Profile updated successfully!');
                router.refresh();
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-2xl border border-slate-200">
            {message && (
                <div className={`p-4 rounded-xl ${message.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {message}
                </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                    <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Professional Title</label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Senior Frontend Developer"
                        className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Bio / Summary</label>
                <textarea
                    rows={4}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Skills (comma separated)</label>
                <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="React, TypeScript, Node.js"
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Resume (PDF)</label>
                <div className="flex items-center gap-4">
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-violet-50 file:text-violet-700 hover:file:bg-violet-100"
                    />
                    {profile?.resume_url && (
                        <span className="text-sm text-green-600">✓ Current Resume Uploaded</span>
                    )}
                </div>
            </div>

            {/* Advanced Sections (JSON for now) */}
            <div className="grid md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Experience (JSON)</label>
                    <textarea
                        rows={6}
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl border border-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <p className="text-xs text-slate-500 mt-1">Format: {'[{"company": "...", "role": "...", "years": "..." }]'}</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Education (JSON)</label>
                    <textarea
                        rows={6}
                        value={education}
                        onChange={(e) => setEducation(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl border border-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={isPending}
                className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
            >
                {isPending ? 'Saving...' : 'Save Profile'}
            </button>
        </form>
    );
}
