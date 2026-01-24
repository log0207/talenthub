import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import {
    Briefcase,
    MapPin,
    Calendar,
    Users,
    Eye,
    Edit,
    Plus,
    Search,
    MoreHorizontal,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default async function RecruiterJobsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // Fetch jobs with application count
    const { data: jobs } = await supabase
        .from('jobs')
        .select('*, applications(count)')
        .eq('recruiter_id', user?.id)
        .order('created_at', { ascending: false });

    // Helper to extract count
    const serializedJobs = (jobs || []).map(job => ({
        id: job.id,
        title: job.title,
        location: job.location,
        job_type: job.job_type,
        status: job.status,
        applications: (job.applications as any)?.[0]?.count || 0,
        views: (job as any).views_count || 0,
        createdAt: job.created_at,
    }));

    const activeJobs = serializedJobs.filter(j => j.status === 'active');

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Job Postings</h1>
                    <p className="text-slate-500 mt-1">Manage and track your open positions</p>
                </div>
                <Link
                    href="/dashboard/recruiter/jobs/new"
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    Post New Job
                </Link>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-slate-500">Total Jobs</p>
                        <p className="text-2xl font-bold text-slate-900">{serializedJobs.length}</p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                        <Briefcase className="w-6 h-6 text-slate-600" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-slate-500">Active</p>
                        <p className="text-2xl font-bold text-emerald-600">{activeJobs.length}</p>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-xl">
                        <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-slate-500">Total Applicants</p>
                        <p className="text-2xl font-bold text-indigo-600">{serializedJobs.reduce((acc, j) => acc + j.applications, 0)}</p>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-xl">
                        <Users className="w-6 h-6 text-indigo-600" />
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-4 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex-1 relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search jobs..."
                        className="w-full pl-10 pr-4 py-2 bg-transparent border-none focus:ring-0 text-slate-700 placeholder:text-slate-400 font-medium"
                    />
                </div>
                <div className="h-8 w-px bg-slate-200" />
                <button className="px-4 py-2 hover:bg-slate-50 rounded-xl text-slate-600 font-medium text-sm transition-colors">
                    Filter
                </button>
            </div>

            {/* Jobs List */}
            {serializedJobs.length > 0 ? (
                <div className="space-y-4">
                    {serializedJobs.map((job) => (
                        <div key={job.id} className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-indigo-200 hover:shadow-md transition-all">
                            <div className="flex flex-col md:flex-row md:items-center gap-6">
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1.5 ${job.status === 'active'
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                                            }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${job.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                            {job.status === 'active' ? 'Active' : 'Closed'}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500 font-medium">
                                        <span className="flex items-center gap-1.5">
                                            <MapPin className="w-4 h-4 text-slate-400" />
                                            {job.location}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Briefcase className="w-4 h-4 text-slate-400" />
                                            {job.job_type}
                                        </span>
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="w-4 h-4 text-slate-400" />
                                            Posted {new Date(job.createdAt).toLocaleDateString('en-GB')}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
                                    <div className="flex items-center gap-6">
                                        <div className="text-center px-2">
                                            <p className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{job.applications}</p>
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide flex items-center gap-1 justify-center">
                                                <Users className="w-3 h-3" /> Apps
                                            </p>
                                        </div>
                                        <div className="h-8 w-px bg-slate-100" />
                                        <div className="text-center px-2">
                                            <p className="text-xl font-bold text-slate-900">{job.views}</p>
                                            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide flex items-center gap-1 justify-center">
                                                <Eye className="w-3 h-3" /> Views
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/dashboard/recruiter/jobs/${job.id}/edit`}
                                            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
                                            title="Edit Job"
                                        >
                                            <Edit className="w-5 h-5" />
                                        </Link>
                                        <Link
                                            href={`/dashboard/recruiter/jobs/${job.id}/applications`}
                                            className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-semibold hover:bg-indigo-100 transition-all border border-indigo-100"
                                        >
                                            View Applicants
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center">
                    <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Briefcase className="w-8 h-8 text-indigo-500" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">No jobs posted yet</h3>
                    <p className="text-slate-500 font-medium max-w-sm mx-auto mt-2">
                        Create your first job posting to start receiving applications from top talent.
                    </p>
                    <Link
                        href="/dashboard/recruiter/jobs/new"
                        className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 hover:scale-105 transition-all"
                    >
                        <Plus className="w-5 h-5" />
                        Post Your First Job
                    </Link>
                </div>
            )}
        </div>
    );
}

