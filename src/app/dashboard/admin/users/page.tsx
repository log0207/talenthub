import { getUsers } from '../actions';
import UsersClient from './UsersClient';
import Link from 'next/link';

interface PageProps {
    searchParams: Promise<{
        role?: string;
        verification_status?: string;
        search?: string;
        page?: string;
    }>;
}

export default async function UsersPage({ searchParams }: PageProps) {
    const params = await searchParams;
    const page = parseInt(params.page || '1');

    const { users, total, error } = await getUsers({
        role: params.role,
        verification_status: params.verification_status,
        search: params.search,
        page,
        limit: 20,
    });

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading users: {error}</p>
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
                        <span>Users</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">User Management 👤</h1>
                    <p className="text-slate-500 mt-1">Manage all job seekers and platform users</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="text-right">
                        <p className="text-2xl font-bold text-slate-900">{total}</p>
                        <p className="text-sm text-slate-500">Total Users</p>
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <StatCard
                    icon="👤"
                    label="Candidates"
                    value={users.filter(u => u.role === 'candidate').length}
                    color="violet"
                />
                <StatCard
                    icon="💼"
                    label="Recruiters"
                    value={users.filter(u => u.role === 'recruiter').length}
                    color="cyan"
                />
                <StatCard
                    icon="✅"
                    label="Verified"
                    value={users.filter(u => u.verification_status === 'verified').length}
                    color="emerald"
                />
                <StatCard
                    icon="⏳"
                    label="Pending"
                    value={users.filter(u => u.verification_status === 'pending').length}
                    color="amber"
                />
                <StatCard
                    icon="🚫"
                    label="Inactive"
                    value={users.filter(u => !u.is_active).length}
                    color="red"
                />
            </div>

            {/* Client Component with Table */}
            <UsersClient
                initialUsers={users}
                totalCount={total}
                currentFilters={{
                    role: params.role,
                    verification_status: params.verification_status,
                    search: params.search,
                    page,
                }}
            />
        </div>
    );
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
    const colors: Record<string, string> = {
        violet: 'bg-blue-50 text-blue-600 border-blue-200',
        cyan: 'bg-cyan-50 text-cyan-600 border-cyan-200',
        emerald: 'bg-emerald-50 text-emerald-600 border-emerald-200',
        amber: 'bg-amber-50 text-amber-600 border-amber-200',
        red: 'bg-red-50 text-red-600 border-red-200',
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md transition-all">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg border ${colors[color]}`}>
                {icon}
            </div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
        </div>
    );
}
