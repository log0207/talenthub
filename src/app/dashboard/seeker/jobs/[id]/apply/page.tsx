import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { PLAN_LIMITS } from '@/lib/plans';
import { ApplyJobForm } from '@/components/dashboard/ApplyJobForm';
import { ArrowLeft, CheckCircle2, AlertTriangle, Building2, MapPin, Briefcase, Zap, Globe } from 'lucide-react';

export default async function ApplyJobPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    // Get job
    const { data: job } = await supabase
        .from('jobs')
        .select(`
            *,
            tenant:tenants(name)
        `)
        .eq('id', id)
        .single();

    if (!job || job.status !== 'active') {
        notFound();
    }

    // Check if already applied
    const { data: existingApplication } = await supabase
        .from('applications')
        .select('status')
        .eq('job_id', id)
        .eq('candidate_id', user.id)
        .single();

    // Check plan limits
    const plan = 'Free';
    const limits = PLAN_LIMITS.seeker[plan as keyof typeof PLAN_LIMITS.seeker] || PLAN_LIMITS.seeker.Free;
    const applicationLimit = limits.applications_per_month;

    // Usage calc
    let applicationsUsed = 0;
    if (applicationLimit !== -1) {
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { count } = await supabase
            .from('applications')
            .select('*', { count: 'exact', head: true })
            .eq('candidate_id', user.id)
            .gte('created_at', startOfMonth.toISOString());

        applicationsUsed = count || 0;
    }

    const canApply = applicationLimit === -1 || applicationsUsed < applicationLimit;
    const companyName = job.tenant?.name || 'Company';

    const serializedJob = {
        id: job.id,
        title: job.title,
        description: job.description,
        location: job.location,
        job_type: job.job_type,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        skills: job.skills || [],
        company: companyName,
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header / Nav */}
            <div>
                <Link
                    href={`/dashboard/seeker/jobs/${id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors mb-6 group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Job Details
                </Link>

                <div className="flex items-start gap-5">
                    <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-white border border-slate-200 shadow-sm items-center justify-center text-2xl font-bold text-indigo-600 shrink-0">
                        {serializedJob.company[0]}
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Apply for {serializedJob.title}</h1>
                        <p className="text-lg text-slate-500 mt-1 flex items-center gap-2">
                            at <span className="font-semibold text-slate-700">{serializedJob.company}</span>
                        </p>
                    </div>
                </div>
            </div>

            {/* Already Applied */}
            {existingApplication && (
                <div className="rounded-3xl bg-emerald-50 border border-emerald-100 p-8 text-center shadow-sm">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold text-emerald-900 mb-2">Application Submitted!</h2>
                    <p className="text-emerald-700 font-medium mb-6">
                        You have already applied for this position. The current status is: <span className="underline decoration-2 underline-offset-2 capitalize">{existingApplication.status}</span>.
                    </p>
                    <Link
                        href="/dashboard/seeker/applications"
                        className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
                    >
                        View My Applications
                    </Link>
                </div>
            )}

            {/* Limit Reached */}
            {!existingApplication && !canApply && (
                <div className="rounded-3xl bg-amber-50 border border-amber-100 p-8 text-center shadow-sm">
                    <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertTriangle className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold text-amber-900 mb-2">Application Limit Reached</h2>
                    <p className="text-amber-700 font-medium mb-6 max-w-sm mx-auto">
                        You've used <span className="font-bold">{applicationsUsed}</span> out of <span className="font-bold">{applicationLimit}</span> applications included in your Free plan this month.
                    </p>
                    <Link
                        href="/dashboard/seeker/billing"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-600 text-white font-bold hover:bg-amber-700 transition-colors shadow-lg shadow-amber-200"
                    >
                        <Zap className="w-4 h-4 fill-white" /> Upgrade to Premium
                    </Link>
                </div>
            )}

            {/* Application Form */}
            {!existingApplication && canApply && (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
                    <div className="p-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80" />
                    <div className="p-8 md:p-10">
                        <div className="mb-8 pb-8 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-slate-900 mb-4">Job Summary</h3>
                            <div className="flex flex-wrap gap-4 text-sm font-medium text-slate-600">
                                <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                    <MapPin className="w-4 h-4 text-indigo-500" /> {serializedJob.location}
                                </span>
                                <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                    <Briefcase className="w-4 h-4 text-purple-500" /> {serializedJob.job_type}
                                </span>
                                {serializedJob.skills.slice(0, 3).map((skill: string) => (
                                    <span key={skill} className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-100">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <ApplyJobForm
                            jobId={serializedJob.id}
                            applicationLimit={applicationLimit}
                            applicationsUsed={applicationsUsed}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
