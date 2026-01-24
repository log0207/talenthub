import { getPaymentRecords } from '../actions';
import PaymentsClient from './PaymentsClient';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

interface PageProps {
    searchParams: Promise<{
        status?: string;
        payment_type?: string;
        from_date?: string;
        to_date?: string;
        page?: string;
    }>;
}

export default async function PaymentsPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = parseInt(params.page || '1');

    const { payments, total, error } = await getPaymentRecords({
        status: params.status,
        payment_type: params.payment_type,
        from_date: params.from_date,
        to_date: params.to_date,
        page,
        limit: 20,
    });

    // Get totals by status
    const supabase = await createClient();
    const { data: statsData } = await supabase
        .from('payment_records')
        .select('status, amount');

    const stats = {
        pending: 0,
        completed: 0,
        failed: 0,
        totalAmount: 0,
    };

    statsData?.forEach((p: { status: string; amount: number }) => {
        if (p.status === 'pending') stats.pending += Number(p.amount);
        if (p.status === 'completed') {
            stats.completed += Number(p.amount);
            stats.totalAmount += Number(p.amount);
        }
        if (p.status === 'failed') stats.failed += Number(p.amount);
    });

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading payments: {error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                        <Link href="/dashboard/admin" className="hover:text-blue-600 transition-colors">Admin</Link>
                        <span>/</span>
                        <span>Payments</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Payment Records 💳</h1>
                    <p className="text-slate-500 mt-1">Track all platform transactions</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-emerald-600">₹{stats.totalAmount.toLocaleString()}</p>
                    <p className="text-sm text-slate-500">Total Revenue</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center text-lg">
                        ✅
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">₹{stats.completed.toLocaleString()}</p>
                    <p className="text-sm text-slate-500">Completed</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center text-lg">
                        ⏳
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">₹{stats.pending.toLocaleString()}</p>
                    <p className="text-sm text-slate-500">Pending</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 border border-red-200 flex items-center justify-center text-lg">
                        ❌
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">₹{stats.failed.toLocaleString()}</p>
                    <p className="text-sm text-slate-500">Failed</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center text-lg">
                        📊
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">{total}</p>
                    <p className="text-sm text-slate-500">Total Records</p>
                </div>
            </div>

            {/* Client Component */}
            <PaymentsClient
                initialPayments={payments}
                totalCount={total}
                currentFilters={{
                    status: params.status,
                    payment_type: params.payment_type,
                    from_date: params.from_date,
                    to_date: params.to_date,
                    page,
                }}
            />
        </div>
    );
}
