import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
    Search,
    MapPin,
    Briefcase,
    DollarSign,
    Calendar,
    ArrowRight,
    Filter,
    Building2,
    CheckCircle2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default async function SeekerJobsPage({
    searchParams,
}: {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    const params = await searchParams;
    const q = (params.q as string) || '';
    const location = (params.location as string) || '';
    const jobType = (params.type as string) || '';

    let query = supabase
        .from('jobs')
        .select(`
            *,
            tenant:tenants(name),
            applications(candidate_id)
        `)
        .eq('status', 'active');

    if (q) {
        query = query.ilike('title', `%${q}%`);
    }
    if (location) {
        query = query.ilike('location', `%${location}%`);
    }
    if (jobType) {
        query = query.eq('job_type', jobType);
    }

    query = query.order('created_at', { ascending: false });

    const { data: jobs } = await query;

    const serializedJobs = (jobs || []).map((job) => {
        const hasApplied = job.applications?.some((app: any) => app.candidate_id === user.id);

        return {
            id: job.id,
            title: job.title,
            description: job.description?.substring(0, 150) + (job.description?.length > 150 ? '...' : ''),
            location: job.location,
            job_type: job.job_type,
            salary_min: job.salary_min,
            salary_max: job.salary_max,
            skills: job.skills || [],
            company: job.tenant?.name || 'Company',
            createdAt: job.created_at,
            hasApplied: hasApplied,
        };
    });

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Discover Jobs</h1>
                <p className="text-slate-500 mt-1">Find your next big opportunity</p>
            </div>

            {/* Search Filters */}
            <form className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-2">
                <div className="flex-1 relative border-b md:border-b-0 md:border-r border-slate-100 p-1">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        name="q"
                        defaultValue={q}
                        type="text"
                        placeholder="Search for roles..."
                        className="w-full pl-10 pr-4 py-2 bg-transparent border-none focus:ring-0 text-slate-900 placeholder:text-slate-400 font-medium"
                    />
                </div>
                <div className="md:w-1/4 relative border-b md:border-b-0 md:border-r border-slate-100 p-1">
                    <MapPin className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        name="location"
                        defaultValue={location}
                        type="text"
                        placeholder="Location..."
                        className="w-full pl-10 pr-4 py-2 bg-transparent border-none focus:ring-0 text-slate-900 placeholder:text-slate-400 font-medium"
                    />
                </div>
                <div className="md:w-1/5 relative p-1">
                    <select
                        name="type"
                        defaultValue={jobType}
                        className="w-full px-4 py-2 bg-transparent border-none focus:ring-0 text-slate-700 font-medium appearance-none cursor-pointer"
                    >
                        <option value="">All Types</option>
                        <option value="full-time">Full Time</option>
                        <option value="part-time">Part Time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                    </select>
                </div>
                <button type="submit" className="px-6 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
                    Search
                </button>
            </form>

            {/* Stats / Results Bar */}
            <div className="flex items-center justify-between px-1">
                <p className="text-sm font-semibold text-slate-500 flex items-center gap-2">
                    <Briefcase className="w-4 h-4" />
                    {serializedJobs.length} {serializedJobs.length === 1 ? 'job' : 'jobs'} found
                </p>
            </div>

            {/* Jobs List */}
            {serializedJobs.length > 0 ? (
                <div className="grid gap-4">
                    {serializedJobs.map((job) => (
                        <div key={job.id} className="group bg-white rounded-3xl border border-slate-200 p-6 hover:shadow-lg hover:border-indigo-100 transition-all relative overflow-hidden">
                            {/* Decorative gradient on hover */}
                            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />

                            <div className="flex flex-col md:flex-row gap-6">
                                {/* Logo / Icon Placeholder */}
                                <div className="hidden md:flex flex-shrink-0">
                                    <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-2xl font-bold text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                        {job.company?.[0]?.toUpperCase() || <Building2 className="w-8 h-8" />}
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-start justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <h3 className="font-bold text-slate-900 text-xl group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                                {job.hasApplied && (
                                                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-bold flex items-center gap-1">
                                                        <CheckCircle2 className="w-3.5 h-3.5" /> Applied
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-slate-500 font-medium mt-1 flex items-center gap-2">
                                                {job.company}
                                                <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                <span className="text-slate-400 text-sm">Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                                            </p>
                                        </div>
                                        <div className="text-right hidden sm:block">
                                            {job.salary_min && job.salary_max ? (
                                                <p className="font-bold text-slate-900 whitespace-nowrap">
                                                    ₹{(job.salary_min / 1000).toFixed(0)}k - {(job.salary_max / 1000).toFixed(0)}k
                                                </p>
                                            ) : (
                                                <p className="text-slate-400 italic text-sm">Salary undisclosed</p>
                                            )}
                                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide mt-1">per year</p>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 mt-4 text-sm font-medium text-slate-500">
                                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                                            <MapPin className="w-4 h-4 text-slate-400" /> {job.location}
                                        </span>
                                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                                            <Briefcase className="w-4 h-4 text-slate-400" /> {job.job_type}
                                        </span>
                                        {job.skills.slice(0, 3).map((skill: string) => (
                                            <span key={skill} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-slate-600">
                                                {skill}
                                            </span>
                                        ))}
                                        {job.skills.length > 3 && (
                                            <span className="text-xs text-slate-400">+{job.skills.length - 3} more</span>
                                        )}
                                    </div>

                                    <p className="text-slate-600 mt-4 leading-relaxed line-clamp-2">
                                        {job.description}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-slate-50">
                                {job.hasApplied ? (
                                    <Link
                                        href="/dashboard/seeker/applications"
                                        className="px-6 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold hover:bg-emerald-100 transition-all text-sm"
                                    >
                                        View Status
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={`/dashboard/seeker/jobs/${job.id}`}
                                            className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 hover:text-slate-900 transition-all text-sm"
                                        >
                                            View Details
                                        </Link>
                                        <Link
                                            href={`/dashboard/seeker/jobs/${job.id}/apply`}
                                            className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 active:scale-95 transition-all text-sm flex items-center gap-2"
                                        >
                                            Apply Now <ArrowRight className="w-4 h-4" />
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-3xl bg-white border border-dashed border-slate-300 p-16 text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Search className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">No jobs found</h3>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                        We couldn't find any jobs matching your search criteria. Try adjusting your filters.
                    </p>
                    <Link href="/dashboard/seeker/jobs" className="inline-block mt-6 px-6 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors">
                        Clear all filters
                    </Link>
                </div>
            )}
        </div>
    );
}
