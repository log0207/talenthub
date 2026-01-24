import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { LoginForm } from './LoginForm';
import Link from 'next/link';

interface LoginPageProps {
    searchParams: Promise<{ redirectTo?: string; registered?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
    const session = await auth();

    if (session?.user) {
        const role = session.user.role;
        if (role === 'admin' || role === 'system') redirect('/dashboard/admin');
        if (role === 'candidate') redirect('/dashboard/seeker');
        if (role === 'recruiter') redirect('/dashboard/recruiter');
        redirect('/dashboard/seeker');
    }

    const params = await searchParams;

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
                        <Link href="/auth/register" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-all">
                            Sign Up
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <div className="pt-24 pb-12 px-6 flex items-center justify-center min-h-screen">
                <div className="w-full max-w-md">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-slate-900">Welcome back</h1>
                        <p className="text-slate-500 mt-2">Sign in to your account</p>
                    </div>

                    {/* Success Message */}
                    {params.registered && (
                        <div className="mb-6 p-4 rounded-xl bg-green-50 border border-green-100 text-green-700 text-sm">
                            ✓ Account created! Please sign in.
                        </div>
                    )}

                    {/* Login Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                        <LoginForm redirectTo={params.redirectTo} />
                    </div>

                    {/* Footer */}
                    <p className="text-center text-sm text-slate-500 mt-6">
                        Don&apos;t have an account?{' '}
                        <Link href="/auth/register" className="font-medium text-slate-900 hover:underline">
                            Sign up
                        </Link>
                        {' '}or{' '}
                        <Link href="/auth/tenant/register" className="font-medium text-slate-900 hover:underline">
                            Register Company
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
