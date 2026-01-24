import Link from 'next/link';
import { auth } from '@/lib/auth';

export default async function PricingPage() {
    const session = await auth();
    const isLoggedIn = !!session?.user;
    const userRole = session?.user?.role;
    const userPlan = session?.user?.subscription?.plan || 'Free';

    const dashboardUrl = userRole === 'admin' || userRole === 'system'
        ? '/dashboard/admin'
        : userRole === 'recruiter'
            ? '/dashboard/recruiter'
            : '/dashboard/seeker';


    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link href="/" className="text-xl font-bold text-slate-900">
                        TalentHub
                    </Link>
                    <div className="flex items-center gap-4">
                        {isLoggedIn ? (
                            <>
                                <span className="text-sm text-slate-600">Hi, {session?.user?.name?.split(' ')[0]}</span>
                                <Link href={dashboardUrl} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-all">
                                    Dashboard
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link href="/auth/login" className="text-sm font-medium text-slate-700 hover:text-slate-900">
                                    Sign in
                                </Link>
                                <Link href="/auth/register" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-all">
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* Header */}
            <section className="pt-28 pb-8 px-6 text-center">
                <h1 className="text-4xl font-bold text-slate-900">Simple, transparent pricing</h1>
                <p className="text-slate-600 mt-3 max-w-xl mx-auto">
                    Choose the plan that fits your needs. Upgrade or downgrade anytime.
                </p>
            </section>

            {/* Current Plan (if logged in) */}
            {isLoggedIn && (
                <section className="pb-8 px-6">
                    <div className="max-w-5xl mx-auto">
                        <div className="rounded-2xl bg-white border border-slate-200 p-6 flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">Your current plan</p>
                                <p className="text-xl font-bold text-slate-900 mt-1">{session?.user?.subscription?.plan || 'Free'} Plan</p>
                                <p className="text-sm text-slate-500 mt-1">
                                    {session?.user?.subscription?.plan && session.user.subscription.plan !== 'Free'
                                        ? `Active subscription`
                                        : 'Basic access with limited features'}
                                </p>
                            </div>
                            <Link href={userRole === 'admin' ? '/dashboard/admin/billing' : `${dashboardUrl}/billing`} className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-all">
                                Manage Billing →
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* Job Seeker Plans */}
            <section className="pb-16 px-6">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-xl font-bold text-slate-900 mb-6 text-center">For Job Seekers</h2>
                    <div className="grid md:grid-cols-4 gap-5">
                        <PricingCard
                            name="Free"
                            price="₹0"
                            features={["1 job application/month", "Basic profile", "Job alerts"]}
                            ctaHref="/auth/register?role=candidate"
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'candidate' && userPlan === 'Free'}
                        />
                        <PricingCard
                            name="Starter"
                            price="₹299"
                            features={["5 job applications", "Enhanced profile", "Email support"]}
                            ctaHref="/auth/register?role=candidate"
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'candidate' && userPlan === 'Starter'}
                        />
                        <PricingCard
                            name="Pro"
                            price="₹799"
                            features={["15 job applications", "5 HR connects", "Resume builder", "Priority review"]}
                            ctaHref="/auth/register?role=candidate"
                            highlighted
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'candidate' && userPlan === 'Pro'}
                        />
                        <PricingCard
                            name="Premium"
                            price="₹1,499"
                            features={["Unlimited applications", "15 HR connects", "Career coaching", "Verified badge"]}
                            ctaHref="/auth/register?role=candidate"
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'candidate' && userPlan === 'Premium'}
                        />
                    </div>
                </div>
            </section>

            {/* Recruiter Plans */}
            <section className="py-16 px-6 bg-white border-y border-slate-200">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-xl font-bold text-slate-900 mb-6 text-center">For Recruiters</h2>
                    <div className="grid md:grid-cols-4 gap-5">
                        <PricingCard
                            name="Free"
                            price="₹0"
                            features={["1 job posting", "10 candidate views", "Basic search"]}
                            ctaHref="/auth/register?role=recruiter"
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'recruiter' && userPlan === 'Free'}
                        />
                        <PricingCard
                            name="Basic"
                            price="₹1,999"
                            features={["5 job postings", "50 candidate views", "Basic filters"]}
                            ctaHref="/auth/register?role=recruiter"
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'recruiter' && userPlan === 'Basic'}
                        />
                        <PricingCard
                            name="Business"
                            price="₹4,999"
                            features={["20 job postings", "200 candidate views", "Advanced filters", "ATS integration"]}
                            ctaHref="/auth/register?role=recruiter"
                            highlighted
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'recruiter' && userPlan === 'Business'}
                        />
                        <PricingCard
                            name="Enterprise"
                            price="₹9,999"
                            features={["Unlimited postings", "Unlimited views", "Dedicated manager", "API access"]}
                            ctaHref="/auth/register?role=recruiter"
                            isLoggedIn={isLoggedIn}
                            isCurrent={isLoggedIn && userRole === 'recruiter' && userPlan === 'Enterprise'}
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-8 px-6">
                <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-slate-500">
                    <span>© 2026 TalentHub</span>
                    <div className="flex gap-6">
                        <Link href="#" className="hover:text-slate-900">Privacy</Link>
                        <Link href="#" className="hover:text-slate-900">Terms</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function PricingCard({
    name,
    price,
    features,
    ctaHref,
    highlighted,
    isLoggedIn,
    isCurrent
}: {
    name: string;
    price: string;
    features: string[];
    ctaHref: string;
    highlighted?: boolean;
    isLoggedIn?: boolean;
    isCurrent?: boolean;
}) {
    return (
        <div className={`rounded-2xl p-5 relative ${highlighted ? 'bg-slate-900 text-white ring-2 ring-slate-900' : 'bg-white border border-slate-200'} ${isCurrent ? 'ring-2 ring-green-500' : ''}`}>
            {highlighted && <div className="text-xs font-semibold text-slate-300 mb-2">POPULAR</div>}
            {isCurrent && <div className="absolute -top-3 left-4 px-2 py-0.5 rounded bg-green-500 text-white text-xs font-semibold">CURRENT</div>}
            <h3 className="text-lg font-bold">{name}</h3>
            <div className="mt-2">
                <span className="text-2xl font-bold">{price}</span>
                <span className={highlighted ? 'text-slate-300' : 'text-slate-500'}>/mo</span>
            </div>

            <ul className="mt-4 space-y-2">
                {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                        <span className={highlighted ? 'text-green-400' : 'text-green-600'}>✓</span>
                        {f}
                    </li>
                ))}
            </ul>

            {isCurrent ? (
                <div className="mt-5 w-full py-2.5 rounded-xl text-center text-sm font-medium bg-green-50 text-green-700">
                    Current Plan
                </div>
            ) : (
                <Link
                    href={isLoggedIn ? '/dashboard/seeker/billing' : ctaHref}
                    className={`mt-5 block w-full py-2.5 rounded-xl text-center text-sm font-medium transition-all ${highlighted
                        ? 'bg-white text-slate-900 hover:bg-slate-100'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                >
                    {isLoggedIn ? 'Upgrade' : 'Get Started'}
                </Link>
            )}
        </div>
    );
}
