import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function SeekerApplicationsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    const { data: applications } = await supabase
        .from('applications')
        .select(`
            id,
            status,
            created_at,
            job:jobs!inner (
                title,
                location,
                job_type,
                tenant:tenants(name)
            )
        `)
        .eq('candidate_id', user.id)
        .order('created_at', { ascending: false });

    // Helper to format data
    const serializedApplications = (applications || []).map((app) => {
        const job = app.job as any;
        return {
            id: app.id,
            jobTitle: job?.title || 'Job',
            company: job?.tenant?.name || 'Company',
            location: job?.location || 'Remote',
            job_type: job?.job_type || 'full-time',
            status: app.status,
            appliedAt: app.created_at,
        };
    });

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
                <p className="text-slate-500 mt-1">Track your job applications</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
                <StatCard label="Total" value={serializedApplications.length} />
                <StatCard label="Pending" value={serializedApplications.filter(a => a.status === 'pending').length} color="amber" />
                <StatCard label="Shortlisted" value={serializedApplications.filter(a => a.status === 'reviewing' || a.status === 'interviewing').length} color="green" />
                <StatCard label="Rejected" value={serializedApplications.filter(a => a.status === 'rejected').length} color="red" />
            </div>

            {/* Applications List */}
            {serializedApplications.length > 0 ? (
                <div className="space-y-3">
                    {serializedApplications.map((app) => (
                        <div key={app.id} className="rounded-2xl bg-white border border-slate-200 p-5 hover:shadow-md transition-all">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h3 className="font-semibold text-slate-900">{app.jobTitle}</h3>
                                    <p className="text-violet-600">{app.company}</p>
                                    <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                                        <span>📍 {app.location}</span>
                                        <span>💼 {app.job_type}</span>
                                        <span>📅 Applied {new Date(app.appliedAt).toLocaleDateString('en-GB')}</span>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${app.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                    app.status === 'reviewing' ? 'bg-blue-100 text-blue-700' :
                                        app.status === 'interviewing' ? 'bg-green-100 text-green-700' :
                                            app.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                                app.status === 'offered' ? 'bg-emerald-100 text-emerald-700' :
                                                    'bg-slate-100 text-slate-700'
                                    }`}>
                                    {app.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
                    <span className="text-4xl mb-4 block">📄</span>
                    <p className="text-slate-600 font-medium">No applications yet</p>
                    <p className="text-sm text-slate-500 mt-1">Start applying to jobs to see them here.</p>
                    <Link
                        href="/dashboard/seeker/jobs"
                        className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700"
                    >
                        Browse Jobs
                    </Link>
                </div>
            )}
        </div>
    );
}

function StatCard({ label, value, color }: { label: string; value: number; color?: string }) {
    const colorClass = color === 'amber' ? 'text-amber-600' :
        color === 'green' ? 'text-green-600' :
            color === 'red' ? 'text-red-600' : 'text-slate-900';
    return (
        <div className="rounded-2xl bg-white border border-slate-200 p-4">
            <p className={`text-2xl font-bold ${colorClass}`}>{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
        </div>
    );
}
