import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';

export default async function AdminBillingPage() {
    const supabase = await createClient();

    // Stats
    const { count: totalUsers } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
    // Assume tenants with a plan are "paid users" for now? Or check a subscription flag in tenants/profiles?
    // Let's count tenants with status 'active' as a proxy for paid/active usage?
    const { count: paidTenants } = await supabase.from('tenants').select('*', { count: 'exact', head: true }).eq('status', 'active');

    const subscribedUsers = paidTenants || 0;
    const users = totalUsers || 0;

    const totalRevenue = 0; // Legacy revenue archived

    // Recent subscriptions (Active Tenants)
    const { data: recentTenants } = await supabase
        .from('tenants')
        .select('name, config, created_at, status')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(10);

    const subscriptions = (recentTenants || []).map(t => ({
        name: t.name,
        email: 'N/A', // Tenant doesn't have email directly, would need joined owner profile
        plan: (t.config as any)?.plan || 'Free',
        role: 'Tenant',
        date: new Date(t.created_at).toLocaleDateString('en-GB')
    }));

    return (
        <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Platform Billing</h1>
                <p className="text-slate-500 mt-1">Revenue and subscription management</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatCard icon="👥" label="Total Users" value={String(users)} />
                <StatCard icon="💳" label="Paid Subscribers" value={String(subscribedUsers)} />
                <StatCard icon="📈" label="Conversion" value={users > 0 ? `${Math.round((subscribedUsers / users) * 100)}%` : '0%'} />
                <StatCard icon="💰" label="Total Revenue" value={`₹${totalRevenue.toLocaleString()}`} />
            </div>

            {/* Recent Subscriptions */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <h2 className="font-semibold text-slate-900 mb-4">Recent Subscriptions</h2>
                {subscriptions.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100">
                                    <th className="text-left py-2 font-medium text-slate-500">User/Tenant</th>
                                    <th className="text-left py-2 font-medium text-slate-500">Role</th>
                                    <th className="text-left py-2 font-medium text-slate-500">Plan</th>
                                    <th className="text-left py-2 font-medium text-slate-500">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {subscriptions.map((sub, i) => (
                                    <tr key={i} className="border-b border-slate-50">
                                        <td className="py-3">
                                            <p className="font-medium text-slate-900">{sub.name}</p>
                                            <p className="text-xs text-slate-500">{sub.email}</p>
                                        </td>
                                        <td className="py-3 capitalize text-slate-600">{sub.role}</td>
                                        <td className="py-3">
                                            <span className="px-2 py-1 rounded-full bg-green-50 text-green-700 text-xs font-medium">
                                                {sub.plan}
                                            </span>
                                        </td>
                                        <td className="py-3 text-slate-500">{sub.date}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-8 text-slate-500">
                        <p>No paid subscriptions yet.</p>
                        <p className="text-sm mt-1">Subscriptions will appear here after users upgrade.</p>
                    </div>
                )}
            </div>

            {/* Pricing Plans Reference */}
            <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-slate-900">Active Plans</h2>
                    <Link href="/pricing" className="text-sm text-slate-600 hover:text-slate-900">
                        View pricing →
                    </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                    <PlanBadge name="Starter" price="₹299" type="Seeker" />
                    <PlanBadge name="Pro" price="₹799" type="Seeker" />
                    <PlanBadge name="Basic" price="₹1,999" type="Recruiter" />
                    <PlanBadge name="Business" price="₹4,999" type="Recruiter" />
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value }: { icon: string; label: string; value: string }) {
    return (
        <div className="rounded-2xl bg-white border border-slate-200 p-4 hover:shadow-sm transition-all">
            <span className="text-xl">{icon}</span>
            <p className="text-2xl font-bold text-slate-900 mt-2">{value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{label}</p>
        </div>
    );
}

function PlanBadge({ name, price, type }: { name: string; price: string; type: string }) {
    return (
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <p className="font-medium text-slate-900">{name}</p>
            <p className="text-slate-700">{price}/mo</p>
            <p className="text-xs text-slate-500 mt-1">{type}</p>
        </div>
    );
}
