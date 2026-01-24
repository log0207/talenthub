import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import TenantRegisterForm from './RegisterForm';
import Link from 'next/link';

export default async function TenantRegisterPage() {
    const session = await auth();

    // If already logged in, redirect to dashboard
    if (session?.user) {
        const role = session.user.role;
        if (role === 'admin' || role === 'system') redirect('/dashboard/admin');
        if (role === 'candidate') redirect('/dashboard/seeker');
        if (role === 'recruiter') redirect('/dashboard/recruiter');
        redirect('/dashboard/seeker');
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="text-xl font-bold text-slate-900">
                        TalentHub
                    </Link>
                    <div className="flex items-center gap-4">
                        <Link href="/auth/login" className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-all">
                            Sign In
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="pt-24 pb-12 px-6 flex items-center justify-center min-h-screen">
                <div className="w-full max-w-md">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-violet-100 text-violet-600 mb-4">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                        </div>
                        <h1 className="text-3xl font-bold text-slate-900">Register Company</h1>
                        <p className="text-slate-500 mt-2">Create a workspace for your agency</p>
                    </div>

                    {/* Register Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                        <TenantRegisterForm />
                    </div>

                    {/* Footer */}
                    <p className="text-center text-sm text-slate-500 mt-6">
                        Looking for a job?{' '}
                        <Link href="/auth/register" className="font-medium text-slate-900 hover:underline">
                            Register as Candidate
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
