import { createClient } from '@/lib/supabase/server';
import { approveTenant, suspendTenant, deleteTenant } from './actions';
import Link from 'next/link';

export default async function AdminTenantsPage() {
    const supabase = await createClient();

    // Fetch all tenants
    const { data: tenants } = await supabase
        .from('tenants')
        .select('*')
        .order('created_at', { ascending: false });

    // Client components inside Server Component for buttons
    // Since we need interactivity for actions, we can use a separate client component for the table rows
    // or use simple forms for buttons. Forms are easier for actions here.

    return (
        <div className="p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Tenant Management</h1>
                    <p className="text-slate-500 mt-1">Manage agency registrations and approvals</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-slate-700">Agency Name</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Slug (Subdomain)</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Status</th>
                            <th className="px-6 py-4 font-semibold text-slate-700">Created At</th>
                            <th className="px-6 py-4 font-semibold text-slate-700 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {(tenants || []).map((tenant) => (
                            <tr key={tenant.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-900">{tenant.name}</td>
                                <td className="px-6 py-4 text-slate-600">
                                    <a
                                        href={`${process.env.NODE_ENV === 'production' ? 'https' : 'http'}://${tenant.slug}.${process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'localhost:3000'}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-mono text-xs bg-slate-100 px-2 py-1 rounded hover:bg-blue-100 hover:text-blue-700 transition-colors inline-flex items-center gap-1"
                                    >
                                        {tenant.slug}
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                    </a>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${tenant.status === 'active' ? 'bg-green-100 text-green-700' :
                                        tenant.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                        {tenant.status || 'unknown'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-slate-500 text-sm">
                                    {new Date(tenant.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                                    {tenant.status === 'pending' && (
                                        <form action={async () => {
                                            'use server';
                                            await approveTenant(tenant.id);
                                        }}>
                                            <button className="px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-medium hover:bg-green-700">
                                                Approve
                                            </button>
                                        </form>
                                    )}
                                    {tenant.status === 'active' && (
                                        <form action={async () => {
                                            'use server';
                                            await suspendTenant(tenant.id);
                                        }}>
                                            <button className="px-3 py-1.5 rounded-lg border border-amber-200 text-amber-700 text-xs font-medium hover:bg-amber-50">
                                                Suspend
                                            </button>
                                        </form>
                                    )}
                                    {(tenant.status === 'suspended' || tenant.status === 'pending') && (
                                        <form action={async () => {
                                            'use server';
                                            await deleteTenant(tenant.id);
                                        }}>
                                            <button className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50">
                                                Delete
                                            </button>
                                        </form>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {(tenants || []).length === 0 && (
                    <div className="p-12 text-center text-slate-500">
                        No tenants found.
                    </div>
                )}
            </div>
        </div>
    );
}
