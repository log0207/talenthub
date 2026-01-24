import { getUsers } from '../actions';
import RolesClient from './RolesClient';
import Link from 'next/link';

export default async function RolesPage() {
    const { users, error } = await getUsers({ limit: 1000 });

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading users: {error}</p>
                </div>
            </div>
        );
    }

    // Group users by role
    const roleGroups = users.reduce((acc: Record<string, any[]>, user: any) => {
        if (!acc[user.role]) acc[user.role] = [];
        acc[user.role].push(user);
        return acc;
    }, {});

    const roleOrder = ['system', 'admin', 'hr_admin', 'recruiter', 'client', 'candidate'];
    const roleDescriptions: Record<string, string> = {
        system: 'Full platform access with all administrative privileges',
        admin: 'Platform administration including user and tenant management',
        hr_admin: 'Platform HR staff for candidate verification and matching',
        recruiter: 'Tenant HR for job posting and candidate recruitment',
        client: 'Tenant client with limited access',
        candidate: 'Job seeker with profile and job application access',
    };

    const roleColors: Record<string, string> = {
        system: 'bg-purple-50 text-purple-600 border-purple-200',
        admin: 'bg-blue-50 text-blue-600 border-blue-200',
        hr_admin: 'bg-sky-50 text-sky-600 border-sky-200',
        recruiter: 'bg-cyan-50 text-cyan-600 border-cyan-200',
        client: 'bg-emerald-50 text-emerald-600 border-emerald-200',
        candidate: 'bg-slate-50 text-slate-600 border-slate-200',
    };

    return (
        <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                        <Link href="/dashboard/admin" className="hover:text-blue-600 transition-colors">Admin</Link>
                        <span>/</span>
                        <span>Roles</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">User Role Management 🔐</h1>
                    <p className="text-slate-500 mt-1">View and manage user roles across the platform</p>
                </div>
            </div>

            {/* Role Overview Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {roleOrder.map((role) => (
                    <div key={role} className="bg-white rounded-2xl border border-slate-200 p-4 hover:shadow-md transition-all">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center text-lg border ${roleColors[role]}`}>
                            {role === 'system' ? '👑' :
                                role === 'admin' ? '🛡️' :
                                    role === 'hr_admin' ? '👔' :
                                        role === 'recruiter' ? '💼' :
                                            role === 'client' ? '🏢' : '👤'}
                        </div>
                        <p className="text-2xl font-bold text-slate-900 mt-3">{roleGroups[role]?.length || 0}</p>
                        <p className="text-sm text-slate-500 capitalize">{role.replace('_', ' ')}</p>
                    </div>
                ))}
            </div>

            {/* Role Sections */}
            <RolesClient
                roleGroups={roleGroups}
                roleOrder={roleOrder}
                roleDescriptions={roleDescriptions}
                roleColors={roleColors}
            />
        </div>
    );
}
