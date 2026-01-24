import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { RegisterForm } from './RegisterForm';
import Link from 'next/link';

export default async function RegisterPage() {
    const session = await auth();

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
                        <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">
                            Pricing
                        </Link>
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
                        <h1 className="text-3xl font-bold text-slate-900">Create an account</h1>
                        <p className="text-slate-500 mt-2">Join TalentHub today</p>
                    </div>

                    {/* Register Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                        <RegisterForm />
                    </div>

                    {/* Footer */}
                    <p className="text-center text-sm text-slate-500 mt-6">
                        Already have an account?{' '}
                        <Link href="/auth/login" className="font-medium text-slate-900 hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
