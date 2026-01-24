
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

interface PaymentRecord {
    id: string;
    userName: string;
    userEmail: string;
    plan: string;
    amount: number;
    status: string;
    date: Date;
}

export default async function AdminOrdersPage() {
    const supabase = await createClient();

    // Check for admin role
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return redirect('/auth/login');

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'system') return redirect('/dashboard');

    // Since we migrated from Mongo, we might not have payment history in Supabase yet.
    // If we had a 'payments' table, we would query it here.
    // For now, let's query profiles to see if anyone has a paid plan (subscription status).
    // Or we can just show a "Migration Note" if historical data wasn't migrated.

    // Let's assume we want to show *current* subscriptions as orders for now, 
    // or just valid tenants who are 'active' (implying some payment or free tier).

    // Fetch tenants with their plans
    const { data: tenants } = await supabase
        .from('tenants')
        .select('id, name, slug, config, created_at, status')
        .order('created_at', { ascending: false });

    // Mocking payments from tenant config for display purposes based on migration state
    const allPayments: PaymentRecord[] = (tenants || []).map((tenant: any) => ({
        id: tenant.id,
        userName: tenant.name, // Agency Name
        userEmail: `admin@${tenant.slug}.com`, // Placeholder or fetch actual admin email
        plan: tenant.config?.plan || 'Free',
        amount: tenant.config?.plan === 'Professional' ? 99 : 0, // Placeholder pricing
        status: tenant.status === 'active' ? 'captured' : tenant.status,
        date: new Date(tenant.created_at)
    }));

    // Calculate stats
    const successfulPayments = allPayments.filter(p => p.status === 'captured' || p.status === 'active');
    const failedPayments = allPayments.filter(p => p.status === 'suspended' || p.status === 'failed');
    const totalRevenue = successfulPayments.reduce((sum, p) => sum + (p.amount || 0), 0);

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Payment Orders</h1>
                    <p className="text-slate-500 mt-1">View subscription status & transactions</p>
                </div>
                <Link
                    href="/dashboard/admin/billing"
                    className="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 font-medium hover:bg-slate-50"
                >
                    ← Back to Billing
                </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon="💰" label="Est. Revenue" value={`₹${totalRevenue.toLocaleString()}`} color="green" />
                <StatCard icon="✅" label="Active Subs" value={successfulPayments.length} color="green" />
                <StatCard icon="❌" label="Suspended" value={failedPayments.length} color="red" />
                <StatCard icon="📋" label="Total Tenants" value={allPayments.length} color="purple" />
            </div>

            {/* Orders Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-amber-50">
                    <p className="text-sm text-amber-800">
                        <strong>Note:</strong> Historical payment data from MongoDB is archived. Showing current Tenant subscriptions below.
                    </p>
                </div>

                {allPayments.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 bg-slate-50">
                                    <th className="text-left py-3 px-4 font-medium text-slate-600">Agency</th>
                                    <th className="text-left py-3 px-4 font-medium text-slate-600">Plan</th>
                                    <th className="text-left py-3 px-4 font-medium text-slate-600">Amount</th>
                                    <th className="text-left py-3 px-4 font-medium text-slate-600">Status</th>
                                    <th className="text-left py-3 px-4 font-medium text-slate-600">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {allPayments.map((payment, index) => (
                                    <tr key={payment.id + index} className="border-b border-slate-50 hover:bg-slate-50">
                                        <td className="py-4 px-4">
                                            <div>
                                                <p className="font-medium text-slate-900">{payment.userName}</p>
                                                <p className="text-xs text-slate-500">{payment.userEmail}</p>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                                                {payment.plan}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 font-medium text-slate-900">
                                            ₹{payment.amount.toLocaleString()}
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${payment.status === 'captured' || payment.status === 'active'
                                                ? 'bg-green-100 text-green-700'
                                                : payment.status === 'failed' || payment.status === 'suspended'
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-amber-100 text-amber-700'
                                                }`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-slate-500">
                                            {payment.date ? new Date(payment.date).toLocaleDateString('en-GB') : '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-12 text-center">
                        <span className="text-4xl block mb-4">💳</span>
                        <p className="text-slate-600 font-medium">No active subscriptions found</p>
                    </div>
                )}
            </div>
        </div>
    );
}

// ... (keep StatCard component)
function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string | number; color: string }) {
    const gradients: Record<string, string> = {
        purple: 'bg-purple-50 text-purple-600 border-purple-200',
        green: 'bg-emerald-50 text-emerald-600 border-emerald-200',
        red: 'bg-red-50 text-red-600 border-red-200',
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg transition-all">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg border ${gradients[color]}`}>
                {icon}
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
            <p className="text-sm text-slate-500 mt-0.5">{label}</p>
        </div>
    );
}
