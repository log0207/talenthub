import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ApplicationStatusSelect } from '@/components/dashboard/ApplicationStatusSelect';
import { ScheduleInterviewButton } from '@/components/dashboard/ScheduleInterviewButton';
import React from 'react';
import {
    ArrowLeft,
    Briefcase,
    Users,
    Clock,
    CheckCircle2,
    XCircle,
    FileText,
    Calendar,
    Mail,
    Phone,
    MoreHorizontal
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';

export default async function JobApplicationsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    // Verify job belongs to recruiter
    const { data: job } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', id)
        .eq('recruiter_id', user.id)
        .single();

    if (!job) {
        notFound();
    }

    // Fetch applications with candidate profiles
    const { data: applications } = await supabase
        .from('applications')
        .select(`
            *,
            candidate:profiles!candidate_id(id, full_name, email, phone, skills)
        `)
        .eq('job_id', id)
        .order('created_at', { ascending: false });

    const apps = applications || [];

    // Calculate Stats
    const stats = {
        total: apps.length,
        pending: apps.filter(a => a.status === 'pending').length,
        shortlisted: apps.filter(a => ['reviewing', 'interviewing', 'offered'].includes(a.status)).length,
        rejected: apps.filter(a => a.status === 'rejected').length
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header & Nav */}
            <div className="flex flex-col gap-6">
                <Link
                    href="/dashboard/recruiter/jobs"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors w-fit group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Jobs
                </Link>

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm hidden md:block">
                            <Briefcase className="w-8 h-8 text-indigo-600" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{job.title}</h1>
                            <div className="flex items-center gap-3 mt-2 text-sm text-slate-500 font-medium">
                                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                                    <Clock className="w-3.5 h-3.5" />
                                    Posted {new Date(job.created_at).toLocaleDateString()}
                                </span>
                                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${job.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                    <div className={`w-1.5 h-1.5 rounded-full ${job.status === 'active' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
                                    {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Optional: Add "Edit Job" or other actions here */}
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                            <Users className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-500">Total</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 pl-1">{stats.total}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                            <Clock className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-500">Pending</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 pl-1">{stats.pending}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                            <CheckCircle2 className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-500">In Progress</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 pl-1">{stats.shortlisted}</p>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm opacity-70">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                            <XCircle className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-semibold text-slate-500">Rejected</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900 pl-1">{stats.rejected}</p>
                </div>
            </div>

            {/* Candidates Lists */}
            {!apps || apps.length === 0 ? (
                <div className="w-full py-20 bg-white rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 animate-pulse">
                        <Users className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">No applicants yet</h3>
                    <p className="text-slate-500 mt-2 max-w-sm">
                        Candidates will appear here once they apply. Share your job post to attract talent!
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                        <h3 className="font-bold text-slate-800">Candidates List</h3>
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            Sort by: <span className="text-indigo-600 cursor-pointer">Newest</span>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50/50 text-slate-500 font-medium">
                                <tr>
                                    <th className="px-6 py-4">Candidate Profile</th>
                                    <th className="px-6 py-4">Applied</th>
                                    <th className="px-6 py-4">Cover Letter</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {apps.map((app) => (
                                    <tr key={app.id} className="group hover:bg-slate-50/80 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                                                    <AvatarFallback className="bg-indigo-100 text-indigo-700 font-bold">
                                                        {getInitials((app.candidate as any)?.full_name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-bold text-slate-900">{(app.candidate as any)?.full_name || 'Unknown'}</p>
                                                    <p className="text-slate-500 text-xs font-medium flex items-center gap-3 mt-0.5">
                                                        <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> email</span>
                                                        {(app.candidate as any)?.phone && (
                                                            <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> call</span>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 font-medium">
                                            {new Date(app.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                                        </td>
                                        <td className="px-6 py-4">
                                            {app.cover_letter ? (
                                                <div className="group/tooltip relative">
                                                    <div className="flex items-center gap-1.5 text-slate-600 font-medium cursor-help max-w-[140px]">
                                                        <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                                                        <span className="truncate">{app.cover_letter}</span>
                                                    </div>
                                                    <div className="absolute left-0 bottom-full mb-2 w-72 p-4 bg-slate-900 text-white text-xs leading-relaxed rounded-xl shadow-xl opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all z-20 pointer-events-none">
                                                        <p className="font-bold mb-1 text-slate-300">Cover Letter:</p>
                                                        {app.cover_letter}
                                                        <div className="absolute left-4 top-full w-2 h-2 bg-slate-900 rotate-45 -mt-1"></div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-slate-400 text-xs italic">Not provided</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <ApplicationStatusSelect
                                                applicationId={app.id}
                                                currentStatus={app.status}
                                                jobId={id}
                                            />
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <ScheduleInterviewButton
                                                    seekerId={(app.candidate as any)?.id}
                                                    seekerName={(app.candidate as any)?.full_name}
                                                    jobId={id}
                                                    applicationId={app.id}
                                                    compact={true}
                                                />
                                                {/* Optional: Add View Profile Link if we had a dedicated page */}
                                                {/* <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all">
                                                    <MoreHorizontal className="w-5 h-5" />
                                                </button> */}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
