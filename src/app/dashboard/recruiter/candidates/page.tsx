import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import Image from 'next/image';

interface CandidatesPageProps {
    searchParams: { q?: string; skills?: string };
}

export default async function CandidatesPage({ searchParams }: CandidatesPageProps) {
    const supabase = await createClient();
    const query = searchParams.q || '';

    // Global Candidate Pool Query
    // RLS policy "Agencies can view Global Candidates" allows this.

    let dbQuery = supabase
        .from('profiles')
        .select('*')
        .eq('role', 'candidate'); // Explicitly only candidates

    if (query) {
        // Search by name or skills
        // Supabase string search is simple. For array search (skills), we need specific syntax.
        // or() with ilike for name/email.
        dbQuery = dbQuery.or(`full_name.ilike.%${query}%,email.ilike.%${query}%`);
    }

    const { data: candidates, error } = await dbQuery.limit(20);

    if (error) {
        console.error('Error fetching candidates:', error);
    }

    const users = candidates || [];

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Find Candidates</h1>
                    <p className="text-slate-500 mt-1">Search the global talent pool</p>
                </div>
            </div>

            {/* Search Bar */}
            <form className="flex gap-4">
                <div className="flex-1 relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                    <input
                        name="q"
                        defaultValue={query}
                        placeholder="Search by name, skill, or role..."
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                    />
                </div>
                <button type="submit" className="px-6 py-3 bg-violet-600 text-white font-medium rounded-xl hover:bg-violet-700 transition-colors">
                    Search
                </button>
            </form>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user) => (
                    <div key={user.id} className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col hover:border-violet-200 hover:shadow-md transition-all">
                        <div className="flex items-start gap-4">
                            <div className="h-14 w-14 rounded-full bg-slate-100 overflow-hidden relative border border-slate-100">
                                {user.avatar_url ? (
                                    <Image
                                        src={user.avatar_url}
                                        alt={user.full_name || 'Candidate'}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full w-full bg-slate-200 text-slate-500 text-xl font-medium">
                                        {(user.full_name?.[0] || user.email?.[0] || 'U').toUpperCase()}
                                    </div>
                                )}
                            </div>
                            <div>
                                <h3 className="font-semibold text-slate-900 line-clamp-1">{user.full_name || 'Anonymous User'}</h3>
                                <p className="text-sm text-slate-500 line-clamp-1">{user.headline || 'Job Seeker'}</p>
                                <div className="flex items-center gap-1 mt-1 text-xs text-slate-400">
                                    <span>📍 {user.location || 'Remote'}</span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 space-y-3 flex-1">
                            <div className="flex flex-wrap gap-2">
                                {(user.skills || []).slice(0, 3).map((skill: string) => (
                                    <span key={skill} className="px-2.5 py-1 bg-slate-50 text-slate-600 text-xs rounded-lg border border-slate-100">
                                        {skill}
                                    </span>
                                ))}
                                {(user.skills || []).length > 3 && (
                                    <span className="px-2.5 py-1 text-slate-400 text-xs">
                                        +{user.skills.length - 3} more
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3">
                            <Link
                                href={`/dashboard/recruiter/candidates/${user.id}`}
                                className="flex-1 px-4 py-2 text-center rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
                            >
                                View Profile
                            </Link>
                            <Link
                                href={`/dashboard/messages?partnerId=${user.id}`}
                                className="px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                            >
                                💬
                            </Link>
                        </div>
                    </div>
                ))}

                {users.length === 0 && (
                    <div className="col-span-full py-12 text-center text-slate-500">
                        <p className="text-lg">No candidates found matching your search.</p>
                        <p className="text-sm mt-1">Try adjusting your keywords.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
