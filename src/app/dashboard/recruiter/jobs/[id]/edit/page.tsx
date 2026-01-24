import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect, notFound } from 'next/navigation';
import { EditJobForm } from '@/components/dashboard/recruiter/EditJobForm';

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    const { data: job } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', id)
        .eq('recruiter_id', user.id)
        .single();

    if (!job) {
        notFound();
    }

    // Default values if null
    const jobSkills = job.skills && Array.isArray(job.skills) ? job.skills.join(', ') : '';

    const serializedJob = {
        id: job.id,
        title: job.title,
        location: job.location,
        job_type: job.job_type,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        description: job.description,
        skills: jobSkills,
    };

    return (
        <div className="p-6 md:p-8 max-w-3xl mx-auto">
            <div className="mb-6">
                <Link href="/dashboard/recruiter/jobs" className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1">
                    ← Back to Jobs
                </Link>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-8">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Edit Job</h1>
                <p className="text-slate-500 mb-6">Update your job listing details</p>

                <EditJobForm job={serializedJob} />
            </div>
        </div>
    );
}
