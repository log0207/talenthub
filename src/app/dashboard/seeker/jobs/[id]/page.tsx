import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import {
    ArrowLeft,
    MapPin,
    Briefcase,
    DollarSign,
    Calendar,
    Building2,
    Globe,
    ArrowRight,
    CheckCircle2,
    Share2,
    Flag
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default async function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    // Get job with tenant (company) info
    const { data: job } = await supabase
        .from('jobs')
        .select(`
            *,
            tenant:tenants(name, branding, website:config->website, about:config->about)
        `)
        .eq('id', id)
        .eq('status', 'active')
        .single();

    if (!job) {
        notFound();
    }

    // Check application status
    const { data: existingApplication } = await supabase
        .from('applications')
        .select('status')
        .eq('job_id', id)
        .eq('candidate_id', user.id)
        .single();

    const companyName = job.tenant?.name || 'Company';
    const companyWebsite = job.tenant?.website;
    const companyAbout = job.tenant?.about;

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Nav */}
            <div>
                <Link
                    href="/dashboard/seeker/jobs"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Jobs
                </Link>
            </div>

            {/* Hero Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 md:p-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/50 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />

                <div className="flex flex-col md:flex-row gap-8 relative">
                    <div className="hidden md:flex flex-shrink-0">
                        <div className="w-24 h-24 rounded-2xl bg-white border-2 border-slate-100 shadow-sm flex items-center justify-center text-3xl font-bold text-indigo-600">
                            {companyName[0]}
                        </div>
                    </div>

                    <div className="flex-1 space-y-4">
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">{job.title}</h1>
                                <a href="#" className="flex items-center gap-2 text-lg font-medium text-slate-500 mt-2 hover:text-indigo-600 transition-colors w-fit">
                                    <Building2 className="w-5 h-5" />
                                    {companyName}
                                </a>
                            </div>
                            <div className="flex items-center gap-3">
                                {existingApplication ? (
                                    <span className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-50 text-emerald-700 font-bold border border-emerald-100 shadow-sm">
                                        <CheckCircle2 className="w-5 h-5" /> Applied
                                    </span>
                                ) : (
                                    <div className="flex items-center gap-3">
                                        <button className="p-3 rounded-xl border border-slate-200 text-slate-500 hover:text-indigo-600 hover:bg-slate-50 transition-colors" title="Share">
                                            <Share2 className="w-5 h-5" />
                                        </button>
                                        <Link
                                            href={`/dashboard/seeker/jobs/${id}/apply`}
                                            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 active:scale-95 transition-all"
                                        >
                                            Apply Now <ArrowRight className="w-5 h-5" />
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-4 md:gap-8 pt-4 border-t border-slate-100">
                            <div className="flex items-center gap-2.5 text-slate-600 font-medium">
                                <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                                    <MapPin className="w-4 h-4" />
                                </div>
                                {job.location}
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-600 font-medium">
                                <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                                    <Briefcase className="w-4 h-4" />
                                </div>
                                {job.job_type}
                            </div>
                            {job.salary_min && job.salary_max && (
                                <div className="flex items-center gap-2.5 text-slate-600 font-medium">
                                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                                        <DollarSign className="w-4 h-4" />
                                    </div>
                                    ₹{(job.salary_min / 100000).toFixed(1)}L - ₹{(job.salary_max / 100000).toFixed(1)}L
                                </div>
                            )}
                            <div className="flex items-center gap-2.5 text-slate-500 font-medium ml-auto">
                                <Calendar className="w-4 h-4" />
                                Posted {new Date(job.created_at).toLocaleDateString('en-GB')}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="md:col-span-2 space-y-8">
                    <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
                            Job Description
                        </h2>
                        <div className="prose prose-slate max-w-none prose-headings:font-bold prose-a:text-indigo-600">
                            <p className="whitespace-pre-wrap leading-relaxed text-slate-600">
                                {job.description}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-slate-900 mb-6">Required Skills</h2>
                        <div className="flex flex-wrap gap-2">
                            {job.skills && job.skills.map((skill: string) => (
                                <span key={skill} className="px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-slate-700 font-medium">
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm sticky top-24">
                        <h3 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
                            <Building2 className="w-5 h-5 text-slate-400" />
                            About Company
                        </h3>

                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-slate-400">
                                {companyName[0]}
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-900">{companyName}</h4>
                                {companyWebsite && (
                                    <a
                                        href={companyWebsite.startsWith('http') ? companyWebsite : `https://${companyWebsite}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1 mt-0.5"
                                    >
                                        <Globe className="w-3 h-3" /> Visit Website
                                    </a>
                                )}
                            </div>
                        </div>

                        {companyAbout && (
                            <p className="text-sm text-slate-600 leading-relaxed mb-6">
                                {typeof companyAbout === 'string' ? companyAbout : 'We are a leading company in our industry committed to excellence and innovation.'}
                            </p>
                        )}

                        <div className="pt-6 border-t border-slate-100">
                            <button className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2">
                                <Flag className="w-4 h-4" /> Report this job
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
