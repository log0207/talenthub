'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Payment {
    id: string;
    plan: string;
    amount: number;
    date: string;
    status: string;
}

export default function HRBillingPage() {
    const [currentPlan, setCurrentPlan] = useState('Free');
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loadingData, setLoadingData] = useState(true);

    useEffect(() => {
        fetch('/api/user/subscription')
            .then(res => res.json())
            .then(data => {
                if (data.plan) setCurrentPlan(data.plan);
                if (data.payments) setPayments(data.payments);
                setLoadingData(false);
            })
            .catch(() => setLoadingData(false));
    }, []);

    if (loadingData) {
        return (
            <div className="p-8 max-w-5xl mx-auto">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-32 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-slate-900">Billing</h1>
                <p className="text-slate-500 mt-1">View your subscription and payment history</p>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-white">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative">
                    <p className="text-emerald-200 text-sm font-medium">Current Plan</p>
                    <p className="text-3xl font-bold mt-1">{currentPlan}</p>
                    <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-sm">
                        <span className="h-2 w-2 rounded-full bg-green-400"></span>
                        Active
                    </div>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">Payment History</h2>
                </div>
                {payments.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                        {payments.map((payment) => (
                            <div key={payment.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                                <div>
                                    <p className="font-medium text-slate-900">{payment.plan} Plan</p>
                                    <p className="text-sm text-slate-500">
                                        {new Date(payment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-slate-900">₹{payment.amount}</p>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">{payment.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-8 text-center text-slate-500">
                        <p>No payments yet</p>
                    </div>
                )}
            </div>

            <div className="text-center">
                <Link href="/pricing" className="text-sm text-slate-600 hover:text-emerald-600 transition-colors">
                    View all plans →
                </Link>
            </div>
        </div>
    );
}
