import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

export default async function CandidateProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();

    // Fetch profile
    // RLS: Agencies can view Global Candidates
    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .eq('role', 'candidate')
        .single();

    if (!profile) {
        notFound();
    }

    const { data: { user: currentUser } } = await supabase.auth.getUser();

    // Check if there is an existing conversation? 
    // Usually we just link to messages with partnerId.

    // Resume? verification status?
    // Using profile fields directly.

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
            <Link href="/dashboard/recruiter/candidates" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">
                ← Back to Candidates
            </Link>

            {/* Profile Header */}
            <div className="bg-white rounded-2xl border border-slate-200 p-8">
                <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="relative h-24 w-24 md:h-32 md:w-32 rounded-full bg-slate-100 overflow-hidden border-4 border-white shadow-sm flex-shrink-0">
                        {profile.avatar_url ? (
                            <Image
                                src={profile.avatar_url}
                                alt={profile.full_name || 'Candidate'}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full w-full bg-slate-200 text-slate-500 text-3xl font-medium">
                                {(profile.full_name?.[0] || 'U').toUpperCase()}
                            </div>
                        )}
                    </div>

                    <div className="flex-1 space-y-4">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-bold text-slate-900">{profile.full_name || 'Candidate'}</h1>
                                {profile.verification_status === 'verified' && (
                                    <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold uppercase tracking-wide">
                                        Verified
                                    </span>
                                )}
                            </div>
                            <p className="text-lg text-slate-600 mt-1">{profile.headline || 'Job Seeker'}</p>
                            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-3 text-sm text-slate-500">
                                <span className="flex items-center gap-1.5">
                                    📍 {profile.location || 'Remote'}
                                </span>
                                {(profile.experience_years as number) > 0 && (
                                    <span className="flex items-center gap-1.5">
                                        💼 {profile.experience_years} years experience
                                    </span>
                                )}
                                <span className="flex items-center gap-1.5">
                                    📧 {profile.email}
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3 pt-2">
                            <Link
                                href={`/dashboard/messages?partnerId=${profile.id}`}
                                className="px-5 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors flex items-center gap-2"
                            >
                                💬 Message
                            </Link>
                            {/* Schedule Interview */}
                            <Link
                                href={`/dashboard/hr/interviews/new?candidateId=${profile.id}`}
                                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
                            >
                                📅 Schedule Interview
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="md:col-span-2 space-y-6">
                    {/* About */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-8">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">About</h2>
                        <div className="prose prose-slate max-w-none text-slate-600">
                            {profile.bio || profile.summary || 'No bio provided yet.'}
                        </div>
                    </div>

                    {/* Resume */}
                    {profile.resume_url && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-8">
                            <h2 className="text-lg font-bold text-slate-900 mb-4">Resume</h2>
                            <iframe
                                src={profile.resume_url}
                                className="w-full h-96 rounded-xl border border-slate-100"
                            />
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Skills */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-6">
                        <h2 className="font-semibold text-slate-900 mb-4">Skills</h2>
                        <div className="flex flex-wrap gap-2">
                            {profile.skills && (profile.skills as string[]).map((skill: string) => (
                                <span key={skill} className="px-3 py-1.5 bg-slate-50 text-slate-700 rounded-lg text-sm border border-slate-100">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
