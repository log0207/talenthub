import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

async function verifyProfile(formData: FormData) {
    'use server';
    const profileId = formData.get('profileId') as string;
    const action = formData.get('action') as string;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    const verificationStatus = action === 'approve' ? 'verified' : 'rejected';

    await supabase
        .from('profiles')
        .update({
            verification_status: verificationStatus,
            verified_by: user?.id,
            verified_at: new Date().toISOString()
        })
        .eq('id', profileId);

    revalidatePath('/dashboard/admin/verifications');
    revalidatePath('/dashboard/admin');
}

export default async function VerificationsPage() {
    const supabase = await createClient();

    // Fetch pending profiles (verification_status = 'pending')
    // Show all roles that need verification, not just candidates
    const { data: pendingProfiles } = await supabase
        .from('profiles')
        .select('*')
        .eq('verification_status', 'pending');

    const profilesWithUsers = (pendingProfiles || []).map(p => ({
        _id: p.id,
        user: {
            name: p.full_name,
            email: p.email
        },
        role: p.role,
        resume_url: p.resume_url,
        skills: p.skills || []
    }));

    return (
        <div className="section">
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Profile Verifications</h1>
                    <p className="text-slate-500 mt-1">Review and verify candidate profiles</p>
                </div>

                {/* Stats */}
                <div className="flex gap-4">
                    <div className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-100">
                        <span className="text-amber-700 font-medium">{profilesWithUsers.length} pending</span>
                    </div>
                </div>

                {/* Profiles List */}
                {profilesWithUsers.length > 0 ? (
                    <div className="space-y-4">
                        {profilesWithUsers.map((profile) => (
                            <div key={profile._id} className="card p-6">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-4">
                                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-lg font-semibold text-slate-600">
                                            {profile.user?.name?.[0]?.toUpperCase() || '?'}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-slate-900">
                                                    {profile.user?.name || 'Unknown User'}
                                                </h3>
                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${profile.role === 'recruiter' ? 'bg-blue-100 text-blue-700' :
                                                    profile.role === 'candidate' ? 'bg-green-100 text-green-700' :
                                                        profile.role === 'hr_admin' ? 'bg-purple-100 text-purple-700' :
                                                            profile.role === 'system' ? 'bg-blue-100 text-blue-700' :
                                                                'bg-slate-100 text-slate-600'
                                                    }`}>
                                                    {profile.role}
                                                </span>
                                            </div>
                                            <p className="text-sm text-slate-500">{profile.user?.email}</p>

                                            {/* Profile Details */}
                                            <div className="mt-3 space-y-2">
                                                {profile.resume_url && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-slate-500">Resume:</span>
                                                        <a href={profile.resume_url} target="_blank" rel="noopener" className="text-xs text-blue-600 hover:underline">
                                                            View Resume →
                                                        </a>
                                                    </div>
                                                )}
                                                {profile.skills && profile.skills.length > 0 && (
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-xs text-slate-500">Skills:</span>
                                                        {profile.skills.map((skill: string) => (
                                                            <span key={skill} className="px-2 py-0.5 rounded-full bg-slate-100 text-xs text-slate-600">
                                                                {skill}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <form action={verifyProfile}>
                                            <input type="hidden" name="profileId" value={profile._id} />
                                            <input type="hidden" name="action" value="approve" />
                                            <button type="submit" className="px-4 py-2 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-all">
                                                ✓ Approve
                                            </button>
                                        </form>
                                        <form action={verifyProfile}>
                                            <input type="hidden" name="profileId" value={profile._id} />
                                            <input type="hidden" name="action" value="reject" />
                                            <button type="submit" className="px-4 py-2 rounded-xl bg-red-100 text-red-700 text-sm font-medium hover:bg-red-200 transition-all">
                                                ✗ Reject
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card p-12 text-center">
                        <span className="text-4xl mb-4 block">✅</span>
                        <p className="text-slate-600 font-medium">All caught up!</p>
                        <p className="text-sm text-slate-500 mt-1">No pending verifications at this time.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
