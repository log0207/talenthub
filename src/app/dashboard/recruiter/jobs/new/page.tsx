import Link from 'next/link';
import { NewJobForm } from '@/components/dashboard/recruiter/NewJobForm';
import { ArrowLeft, Briefcase, Sparkles } from 'lucide-react';

export default function NewJobPage() {
    return (
        <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
            <div>
                <Link
                    href="/dashboard/recruiter/jobs"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors mb-6 group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Jobs
                </Link>

                <div className="flex items-start gap-4">
                    <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-600/20 text-white">
                        <Briefcase className="w-8 h-8" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Post a New Job</h1>
                        <p className="text-slate-500 mt-1 flex items-center gap-2">
                            Create a compelling job listing to attract the best talent
                            <Sparkles className="w-4 h-4 text-amber-500" />
                        </p>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                <div className="p-8 md:p-10">
                    <NewJobForm />
                </div>
            </div>
        </div>
    );
}
