'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

declare global {
    interface Window {
        Razorpay: any;
    }
}

interface Payment {
    id: string;
    plan: string;
    amount: number;
    date: string;
    status: string;
}

interface SubscriptionData {
    plan: string;
    status: string;
    expires_at?: string;
    usage: {
        candidate_views_this_month: number;
        direct_contacts_used: number;
    };
    limits: {
        job_postings: number;
        candidate_views_per_month: number;
        direct_contacts: number;
        features: string[];
    };
    payments: Payment[];
    nextPlan?: string;
    nextPlanPrice?: number;
}

const RECRUITER_PLAN_IDS: Record<string, string> = {
    'Basic': 'recruiter-basic',
    'Business': 'recruiter-business',
    'Enterprise': 'recruiter-enterprise',
};

export default function RecruiterBillingPage() {
    const [data, setData] = useState<SubscriptionData | null>(null);
    const [isLoading, setIsLoading] = useState<string | null>(null);
    const [loadingData, setLoadingData] = useState(true);

    useEffect(() => {
        fetch('/api/user/subscription')
            .then(res => res.json())
            .then(setData)
            .catch(() => setLoadingData(false))
            .finally(() => setLoadingData(false));
    }, []);

    const handleUpgrade = async (planName: string) => {
        const planId = RECRUITER_PLAN_IDS[planName];
        if (!planId) return;

        setIsLoading(planName);

        try {
            if (!window.Razorpay) {
                const script = document.createElement('script');
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.async = true;
                document.body.appendChild(script);
                await new Promise(resolve => script.onload = resolve);
            }

            const orderRes = await fetch('/api/razorpay/create-order', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ planId }),
            });

            const orderData = await orderRes.json();
            if (!orderRes.ok) throw new Error(orderData.error);

            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: 'TalentHub',
                description: `${planName} Plan`,
                order_id: orderData.orderId,
                handler: async function (response: any) {
                    const verifyRes = await fetch('/api/razorpay/verify', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planId,
                        }),
                    });

                    if (verifyRes.ok) {
                        alert(`🎉 Upgraded to ${planName}!`);
                        window.location.reload();
                    } else {
                        alert('Verification failed.');
                    }
                },
                theme: { color: '#4f46e5' },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error('Payment error:', error);
            alert('Payment failed.');
        } finally {
            setIsLoading(null);
        }
    };

    if (loadingData || !data) {
        return (
            <div className="p-8 max-w-5xl mx-auto">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-40 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    const { plan, expires_at, usage, limits, payments, nextPlan, nextPlanPrice } = data;
    const viewsUsed = usage?.candidate_views_this_month || 0;
    const viewsLimit = limits?.candidate_views_per_month || 10;
    const contactsUsed = usage?.direct_contacts_used || 0;
    const contactsLimit = limits?.direct_contacts || 0;
    const isUnlimitedViews = viewsLimit === -1;

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Billing & Plan</h1>
                <p className="text-slate-500 mt-1">Manage your subscription</p>
            </div>

            {/* Current Plan */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 p-6 text-white">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-indigo-200 text-sm">Current Plan</p>
                            <p className="text-3xl font-bold mt-1">{plan}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full bg-white/20 text-sm flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-green-400"></span>
                            Active
                        </span>
                    </div>
                    {expires_at && (
                        <p className="text-indigo-200 text-sm mt-2">
                            Expires: {new Date(expires_at).toLocaleDateString('en-GB')}
                        </p>
                    )}
                </div>
            </div>

            {/* Usage Stats */}
            <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-slate-600">Candidate Views</p>
                        <span className="text-sm text-slate-500">
                            {isUnlimitedViews ? '∞' : `${viewsUsed}/${viewsLimit}`}
                        </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full ${isUnlimitedViews ? 'bg-green-500' :
                                viewsUsed >= viewsLimit ? 'bg-red-500' : 'bg-indigo-500'
                                }`}
                            style={{ width: isUnlimitedViews ? '25%' : `${Math.min((viewsUsed / viewsLimit) * 100, 100)}%` }}
                        />
                    </div>
                    {!isUnlimitedViews && viewsUsed >= viewsLimit && (
                        <p className="text-xs text-red-500 mt-2">Limit reached! Upgrade to view more.</p>
                    )}
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-slate-600">Direct Contacts</p>
                        <span className="text-sm text-slate-500">
                            {contactsLimit === -1 ? '∞' : `${contactsUsed}/${contactsLimit}`}
                        </span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full ${contactsLimit === 0 ? 'bg-slate-300' :
                                contactsLimit === -1 ? 'bg-green-500' :
                                    contactsUsed >= contactsLimit ? 'bg-red-500' : 'bg-indigo-500'
                                }`}
                            style={{ width: contactsLimit <= 0 ? '0%' : contactsLimit === -1 ? '25%' : `${Math.min((contactsUsed / contactsLimit) * 100, 100)}%` }}
                        />
                    </div>
                    {contactsLimit === 0 && (
                        <p className="text-xs text-slate-500 mt-2">Upgrade to contact candidates directly.</p>
                    )}
                </div>
            </div>

            {/* Plan Features */}
            <div className="rounded-2xl bg-white border border-slate-200 p-5">
                <h2 className="font-semibold text-slate-900 mb-3">Your Plan Features</h2>
                <ul className="space-y-2">
                    {limits?.features?.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-slate-600">
                            <span className="text-indigo-500">✓</span>
                            {feature}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Upgrade */}
            {nextPlan && (
                <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50 p-5">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">Upgrade to {nextPlan}</h2>
                            <p className="text-sm text-slate-600">More job postings, candidate views, and direct contacts.</p>
                        </div>
                        <button
                            onClick={() => handleUpgrade(nextPlan)}
                            disabled={isLoading === nextPlan}
                            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {isLoading === nextPlan ? 'Processing...' : `Upgrade ₹${nextPlanPrice?.toLocaleString()}/mo`}
                        </button>
                    </div>
                </div>
            )}

            {/* Payment History */}
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                    <h2 className="font-semibold text-slate-900">Payment History</h2>
                </div>
                {payments?.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                        {payments.map((p) => (
                            <div key={p.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                                <div>
                                    <p className="font-medium text-slate-900">{p.plan} Plan</p>
                                    <p className="text-sm text-slate-500">{new Date(p.date).toLocaleDateString('en-GB')}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-slate-900">₹{p.amount.toLocaleString()}</p>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">{p.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-8 text-center text-slate-500">No payments yet.</div>
                )}
            </div>

            <div className="text-center">
                <Link href="/pricing" className="text-sm text-slate-600 hover:text-indigo-600">View all plans →</Link>
            </div>
        </div>
    );
}
