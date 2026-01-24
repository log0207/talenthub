import { auth } from '@/lib/auth';
import { getInterviews } from '@/app/dashboard/hr/interviews/actions';
import InterviewCard from '@/components/dashboard/InterviewCard';
import Link from 'next/link';

export default async function InterviewsPage() {
    const session = await auth();
    const interviews = await getInterviews('recruiter');

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Scheduled Interviews</h1>
                    <p className="text-slate-500 mt-1">Manage your upcoming interviews</p>
                </div>
            </div>

            {interviews.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-2xl border border-slate-200">
                    <span className="text-4xl mb-4 block">📅</span>
                    <p className="text-slate-600 font-medium">No interviews scheduled yet</p>
                    <p className="text-sm text-slate-500 mt-1">Schedule interviews from the candidate profiles</p>
                    <Link
                        href="/dashboard/recruiter/candidates"
                        className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-700"
                    >
                        Browse Candidates
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {interviews.map(interview => (
                        <InterviewCard key={interview.id} interview={interview} />
                    ))}
                </div>
            )}
        </div>
    );
}
