'use client';

import { useState, useTransition } from 'react';
import { updatePaymentStatus } from '../actions';

interface Payment {
    id: string;
    amount: number;
    currency: string;
    payment_type: string;
    status: string;
    description: string | null;
    razorpay_order_id: string | null;
    razorpay_payment_id: string | null;
    created_at: string;
    payer: { id: string; full_name: string | null; email: string } | null;
    payee: { id: string; full_name: string | null; email: string } | null;
    tenant: { id: string; name: string } | null;
}

interface PaymentsClientProps {
    initialPayments: Payment[];
    totalCount: number;
    currentFilters: {
        status?: string;
        payment_type?: string;
        from_date?: string;
        to_date?: string;
        page: number;
    };
}

export default function PaymentsClient({ initialPayments, totalCount, currentFilters }: PaymentsClientProps) {
    const [payments, setPayments] = useState(initialPayments);
    const [isPending, startTransition] = useTransition();
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

    const handleStatusUpdate = async (paymentId: string, newStatus: string) => {
        startTransition(async () => {
            const result = await updatePaymentStatus(paymentId, newStatus);
            if (result.success) {
                setPayments(payments.map(p =>
                    p.id === paymentId ? { ...p, status: newStatus } : p
                ));
            }
        });
    };

    const paymentTypes = ['subscription', 'placement_fee', 'commission', 'bonus', 'refund'];
    const statuses = ['pending', 'processing', 'completed', 'failed', 'refunded'];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
            case 'pending': return 'bg-amber-50 text-amber-700 border border-amber-200';
            case 'processing': return 'bg-blue-50 text-blue-700 border border-blue-200';
            case 'failed': return 'bg-red-50 text-red-700 border border-red-200';
            case 'refunded': return 'bg-purple-50 text-purple-700 border border-purple-200';
            default: return 'bg-slate-50 text-slate-700 border border-slate-200';
        }
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'subscription': return 'bg-blue-50 text-blue-700 border border-blue-200';
            case 'placement_fee': return 'bg-cyan-50 text-cyan-700 border border-cyan-200';
            case 'commission': return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
            case 'bonus': return 'bg-amber-50 text-amber-700 border border-amber-200';
            case 'refund': return 'bg-red-50 text-red-700 border border-red-200';
            default: return 'bg-slate-50 text-slate-700 border border-slate-200';
        }
    };

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <form className="flex flex-wrap gap-4">
                    <select
                        name="status"
                        defaultValue={currentFilters.status || ''}
                        className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer transition-all"
                    >
                        <option value="">All Statuses</option>
                        {statuses.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                    <select
                        name="payment_type"
                        defaultValue={currentFilters.payment_type || ''}
                        className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer transition-all"
                    >
                        <option value="">All Types</option>
                        {paymentTypes.map(type => (
                            <option key={type} value={type}>{type.replace('_', ' ')}</option>
                        ))}
                    </select>
                    <input
                        type="date"
                        name="from_date"
                        defaultValue={currentFilters.from_date}
                        className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <input
                        type="date"
                        name="to_date"
                        defaultValue={currentFilters.to_date}
                        className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
                    >
                        Filter
                    </button>
                </form>
            </div>

            {/* Payments Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Date</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Payer</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Payee</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Type</th>
                                <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Amount</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                                <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {payments.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                                        No payment records found
                                    </td>
                                </tr>
                            ) : (
                                payments.map((payment) => (
                                    <tr key={payment.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-slate-900">
                                                {new Date(payment.created_at).toLocaleDateString('en-GB')}
                                            </span>
                                            <p className="text-xs text-slate-500">
                                                {new Date(payment.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </td>
                                        <td className="px-6 py-4">
                                            {payment.payer ? (
                                                <div>
                                                    <p className="font-medium text-slate-900 text-sm">{payment.payer.full_name || 'Unknown'}</p>
                                                    <p className="text-xs text-slate-500">{payment.payer.email}</p>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-slate-400">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {payment.payee ? (
                                                <div>
                                                    <p className="font-medium text-slate-900 text-sm">{payment.payee.full_name || 'Unknown'}</p>
                                                    <p className="text-xs text-slate-500">{payment.payee.email}</p>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-slate-400">Platform</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(payment.payment_type)}`}>
                                                {payment.payment_type.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="font-semibold text-slate-900">
                                                ₹{Number(payment.amount).toLocaleString()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => setSelectedPayment(payment)}
                                                    className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="View Details"
                                                >
                                                    👁️
                                                </button>
                                                {payment.status === 'pending' && (
                                                    <button
                                                        onClick={() => handleStatusUpdate(payment.id, 'completed')}
                                                        disabled={isPending}
                                                        className="p-2 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                        title="Mark Complete"
                                                    >
                                                        ✅
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                        Showing {payments.length} of {totalCount} records
                    </p>
                    <div className="flex gap-2">
                        {currentFilters.page > 1 && (
                            <a
                                href={`?page=${currentFilters.page - 1}${currentFilters.status ? `&status=${currentFilters.status}` : ''}${currentFilters.payment_type ? `&payment_type=${currentFilters.payment_type}` : ''}`}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
                            >
                                Previous
                            </a>
                        )}
                        {payments.length === 20 && (
                            <a
                                href={`?page=${currentFilters.page + 1}${currentFilters.status ? `&status=${currentFilters.status}` : ''}${currentFilters.payment_type ? `&payment_type=${currentFilters.payment_type}` : ''}`}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
                            >
                                Next
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Payment Details Modal */}
            {selectedPayment && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-slate-900">Payment Details</h3>
                            <button
                                onClick={() => setSelectedPayment(null)}
                                className="p-2 hover:bg-slate-100 rounded-lg"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl">
                                <span className="text-slate-600">Amount</span>
                                <span className="text-2xl font-bold text-slate-900">
                                    ₹{Number(selectedPayment.amount).toLocaleString()}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Status</p>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedPayment.status)}`}>
                                        {selectedPayment.status}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Type</p>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(selectedPayment.payment_type)}`}>
                                        {selectedPayment.payment_type.replace('_', ' ')}
                                    </span>
                                </div>
                            </div>

                            {selectedPayment.payer && (
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Payer</p>
                                    <p className="font-medium text-slate-900">{selectedPayment.payer.full_name}</p>
                                    <p className="text-sm text-slate-500">{selectedPayment.payer.email}</p>
                                </div>
                            )}

                            {selectedPayment.payee && (
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Payee</p>
                                    <p className="font-medium text-slate-900">{selectedPayment.payee.full_name}</p>
                                    <p className="text-sm text-slate-500">{selectedPayment.payee.email}</p>
                                </div>
                            )}

                            {selectedPayment.description && (
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Description</p>
                                    <p className="text-sm text-slate-900">{selectedPayment.description}</p>
                                </div>
                            )}

                            {selectedPayment.razorpay_payment_id && (
                                <div>
                                    <p className="text-xs text-slate-500 mb-1">Razorpay ID</p>
                                    <p className="text-sm text-slate-900 font-mono">{selectedPayment.razorpay_payment_id}</p>
                                </div>
                            )}

                            <div>
                                <p className="text-xs text-slate-500 mb-1">Date</p>
                                <p className="text-sm text-slate-900">
                                    {new Date(selectedPayment.created_at).toLocaleString('en-GB')}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setSelectedPayment(null)}
                                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Close
                            </button>
                            {selectedPayment.status === 'pending' && (
                                <>
                                    <button
                                        onClick={() => {
                                            handleStatusUpdate(selectedPayment.id, 'completed');
                                            setSelectedPayment(null);
                                        }}
                                        className="flex-1 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors"
                                    >
                                        Complete
                                    </button>
                                    <button
                                        onClick={() => {
                                            handleStatusUpdate(selectedPayment.id, 'failed');
                                            setSelectedPayment(null);
                                        }}
                                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                                    >
                                        Fail
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
