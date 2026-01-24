'use client';

import { useState, useTransition } from 'react';
import { updateUserStatus, updateUserRole, deleteUser } from '../actions';

interface User {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
    is_active: boolean;
    verification_status: string;
    skills: string[] | null;
    created_at: string;
    tenant: { name: string; slug: string } | null;
}

interface UsersClientProps {
    initialUsers: User[];
    totalCount: number;
    currentFilters: {
        role?: string;
        verification_status?: string;
        search?: string;
        page: number;
    };
}

export default function UsersClient({ initialUsers, totalCount, currentFilters }: UsersClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [isPending, startTransition] = useTransition();
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [newRole, setNewRole] = useState('');

    const handleStatusToggle = async (userId: string, currentStatus: boolean) => {
        startTransition(async () => {
            const result = await updateUserStatus(userId, !currentStatus);
            if (result.success) {
                setUsers(users.map(u =>
                    u.id === userId ? { ...u, is_active: !currentStatus } : u
                ));
            }
        });
    };

    const handleRoleChange = async () => {
        if (!selectedUser || !newRole) return;

        startTransition(async () => {
            const result = await updateUserRole(selectedUser.id, newRole);
            if (result.success) {
                setUsers(users.map(u =>
                    u.id === selectedUser.id ? { ...u, role: newRole } : u
                ));
                setShowRoleModal(false);
                setSelectedUser(null);
            }
        });
    };

    const handleDelete = async (userId: string) => {
        if (!confirm('Are you sure you want to deactivate this user?')) return;

        startTransition(async () => {
            const result = await deleteUser(userId);
            if (result.success) {
                setUsers(users.map(u =>
                    u.id === userId ? { ...u, is_active: false } : u
                ));
            }
        });
    };

    const roles = ['candidate', 'recruiter', 'hr_admin', 'admin', 'system'];
    const verificationStatuses = ['pending', 'verified', 'rejected'];

    return (
        <div className="space-y-6">
            {/* Filters */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                <form className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[200px]">
                        <input
                            type="text"
                            name="search"
                            placeholder="Search by name or email..."
                            defaultValue={currentFilters.search}
                            className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        />
                    </div>
                    <select
                        name="role"
                        defaultValue={currentFilters.role || ''}
                        className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer transition-all"
                    >
                        <option value="">All Roles</option>
                        {roles.map(role => (
                            <option key={role} value={role}>{role}</option>
                        ))}
                    </select>
                    <select
                        name="verification_status"
                        defaultValue={currentFilters.verification_status || ''}
                        className="px-4 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 cursor-pointer transition-all"
                    >
                        <option value="">All Status</option>
                        {verificationStatuses.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-sm hover:shadow-md"
                    >
                        Filter
                    </button>
                </form>
            </div>

            {/* Users Table */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">User</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Role</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Verification</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Tenant</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Joined</th>
                                <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-semibold border border-slate-200">
                                                {user.full_name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900">{user.full_name || 'No Name'}</p>
                                                <p className="text-sm text-slate-500">{user.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${user.role === 'admin' || user.role === 'system'
                                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                                            : user.role === 'hr_admin'
                                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                                : user.role === 'recruiter'
                                                    ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                                                    : 'bg-slate-50 text-slate-700 border-slate-200'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.verification_status === 'verified'
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : user.verification_status === 'rejected'
                                                ? 'bg-red-100 text-red-700'
                                                : 'bg-amber-100 text-amber-700'
                                            }`}>
                                            {user.verification_status || 'pending'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => handleStatusToggle(user.id, user.is_active)}
                                            disabled={isPending}
                                            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${user.is_active
                                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                                                }`}
                                        >
                                            {user.is_active ? 'Active' : 'Inactive'}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4">
                                        {user.tenant ? (
                                            <span className="text-sm text-slate-600">{user.tenant.name}</span>
                                        ) : (
                                            <span className="text-sm text-slate-400">—</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-sm text-slate-500">
                                            {new Date(user.created_at).toLocaleDateString('en-GB')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => {
                                                    setSelectedUser(user);
                                                    setNewRole(user.role);
                                                    setShowRoleModal(true);
                                                }}
                                                className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Change Role"
                                            >
                                                🔄
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user.id)}
                                                disabled={isPending}
                                                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Deactivate"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                        Showing {users.length} of {totalCount} users
                    </p>
                    <div className="flex gap-2">
                        {currentFilters.page > 1 && (
                            <a
                                href={`?page=${currentFilters.page - 1}${currentFilters.role ? `&role=${currentFilters.role}` : ''}${currentFilters.search ? `&search=${currentFilters.search}` : ''}`}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
                            >
                                Previous
                            </a>
                        )}
                        {users.length === 20 && (
                            <a
                                href={`?page=${currentFilters.page + 1}${currentFilters.role ? `&role=${currentFilters.role}` : ''}${currentFilters.search ? `&search=${currentFilters.search}` : ''}`}
                                className="px-4 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
                            >
                                Next
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Role Change Modal */}
            {showRoleModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Change User Role</h3>
                        <p className="text-sm text-slate-600 mb-4">
                            Changing role for <strong>{selectedUser.full_name || selectedUser.email}</strong>
                        </p>
                        <select
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 mb-4 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        >
                            {roles.map(role => (
                                <option key={role} value={role}>{role}</option>
                            ))}
                        </select>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowRoleModal(false)}
                                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRoleChange}
                                disabled={isPending}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm"
                            >
                                {isPending ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
