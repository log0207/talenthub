import Link from 'next/link';

export default function AuthCodeErrorPage() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 max-w-md w-full text-center">
                <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>

                <h1 className="text-2xl font-bold text-slate-900 mb-2">Authentication Failed</h1>
                <p className="text-slate-500 mb-8">
                    We couldn&apos;t sign you in. This usually happens due to a network timeout or an expired login link.
                </p>

                <div className="space-y-3">
                    <Link
                        href="/auth/login"
                        className="block w-full py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-xl transition-colors"
                    >
                        Try Signing In Again
                    </Link>
                    <Link
                        href="/"
                        className="block w-full py-3 px-4 bg-white border border-slate-200 text-slate-600 font-medium rounded-xl hover:bg-slate-50 transition-colors"
                    >
                        Return Home
                    </Link>
                </div>
            </div>

            <div className="mt-8 text-xs text-slate-400">
                Error Code: AUTH_CALLBACK_FAILURE
            </div>
        </div>
    );
}
