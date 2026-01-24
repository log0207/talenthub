'use client';

import { useState, useTransition } from 'react';
import { updateUserRole } from '../actions';

interface User {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
    is_active: boolean;
    created_at: string;
}

interface RolesClientProps {
    roleGroups: Record<string, User[]>;
    roleOrder: string[];
    roleDescriptions: Record<string, string>;
    roleColors: Record<string, string>;
}

export default function RolesClient({ roleGroups, roleOrder, roleDescriptions, roleColors }: RolesClientProps) {
    const [groups, setGroups] = useState(roleGroups);
    const [isPending, startTransition] = useTransition();
    const [expandedRole, setExpandedRole] = useState<string | null>(null);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [newRole, setNewRole] = useState('');

    const handleRoleChange = async () => {
        if (!selectedUser || !newRole || newRole === selectedUser.role) return;

        startTransition(async () => {
            const result = await updateUserRole(selectedUser.id, newRole);
            if (result.success) {
                // Update local state
                const oldRole = selectedUser.role;
                setGroups(prev => {
                    const newGroups = { ...prev };
                    // Remove from old role
                    newGroups[oldRole] = newGroups[oldRole]?.filter(u => u.id !== selectedUser.id) || [];
                    // Add to new role
                    if (!newGroups[newRole]) newGroups[newRole] = [];
                    newGroups[newRole].push({ ...selectedUser, role: newRole });
                    return newGroups;
                });
                setShowRoleModal(false);
                setSelectedUser(null);
            }
        });
    };

    return (
        <div className="space-y-6">
            {roleOrder.map((role) => (
                <div key={role} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                        onClick={() => setExpandedRole(expandedRole === role ? null : role)}
                        className="w-full flex items-center justify-between p-6 hover:bg-slate-50 transition-colors"
                    >
                        <div className="flex items-center gap-4">
                            <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-xl border ${role === 'system' ? 'bg-purple-50 text-purple-600 border-purple-200' :
                                role === 'admin' ? 'bg-blue-50 text-blue-600 border-blue-200' :
                                    role === 'hr_admin' ? 'bg-sky-50 text-sky-600 border-sky-200' :
                                        role === 'recruiter' ? 'bg-cyan-50 text-cyan-600 border-cyan-200' :
                                            role === 'client' ? 'bg-emerald-50 text-emerald-600 border-emerald-200' :
                                                'bg-slate-50 text-slate-600 border-slate-200'
                                }`}>
                                {role === 'system' ? '👑' :
                                    role === 'admin' ? '🛡️' :
                                        role === 'hr_admin' ? '👔' :
                                            role === 'recruiter' ? '💼' :
                                                role === 'client' ? '🏢' : '👤'}
                            </div>
                            <div className="text-left">
                                <h3 className="text-lg font-semibold text-slate-900 capitalize">{role.replace('_', ' ')}</h3>
                                <p className="text-sm text-slate-500">{roleDescriptions[role]}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="px-4 py-2 bg-slate-100 rounded-xl text-sm font-medium text-slate-700">
                                {groups[role]?.length || 0} users
                            </span>
                            <span className="text-slate-400 text-xl">
                                {expandedRole === role ? '▼' : '▶'}
                            </span>
                        </div>
                    </button>

                    {expandedRole === role && (
                        <div className="border-t border-slate-200">
                            {groups[role]?.length > 0 ? (
                                <div className="divide-y divide-slate-100">
                                    {groups[role].map((user) => (
                                        <div key={user.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-semibold border border-slate-200">
                                                    {user.full_name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-900">{user.full_name || 'No Name'}</p>
                                                    <p className="text-sm text-slate-500">{user.email}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {user.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                                <button
                                                    onClick={() => {
                                                        setSelectedUser(user);
                                                        setNewRole(user.role);
                                                        setShowRoleModal(true);
                                                    }}
                                                    className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-xl transition-colors font-medium"
                                                >
                                                    Change Role
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="px-6 py-8 text-center text-slate-500">
                                    No users with this role
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ))}

            {/* Role Change Modal */}
            {showRoleModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Change User Role</h3>
                        <div className="mb-4 p-4 bg-slate-50 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                                    {selectedUser.full_name?.[0]?.toUpperCase() || selectedUser.email[0].toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-medium text-slate-900">{selectedUser.full_name || 'No Name'}</p>
                                    <p className="text-sm text-slate-500">{selectedUser.email}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Select New Role</label>
                            <div className="space-y-2">
                                {roleOrder.map(role => (
                                    <button
                                        key={role}
                                        onClick={() => setNewRole(role)}
                                        className={`w-full p-4 rounded-xl border text-left transition-all ${newRole === role
                                            ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`h-8 w-8 rounded-lg flex items-center justify-center text-sm ${role === 'system' ? 'bg-purple-50 text-purple-600' :
                                                role === 'admin' ? 'bg-blue-50 text-blue-600' :
                                                    role === 'hr_admin' ? 'bg-sky-50 text-sky-600' :
                                                        role === 'recruiter' ? 'bg-cyan-50 text-cyan-600' :
                                                            role === 'client' ? 'bg-emerald-50 text-emerald-600' :
                                                                'bg-slate-50 text-slate-600'
                                                }`}>
                                                {role === 'system' ? '👑' :
                                                    role === 'admin' ? '🛡️' :
                                                        role === 'hr_admin' ? '👔' :
                                                            role === 'recruiter' ? '💼' :
                                                                role === 'client' ? '🏢' : '👤'}
                                            </div>
                                            <div>
                                                <p className="font-medium text-slate-900 capitalize">{role.replace('_', ' ')}</p>
                                                <p className="text-xs text-slate-500">{roleDescriptions[role]}</p>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowRoleModal(false)}
                                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleRoleChange}
                                disabled={isPending || newRole === selectedUser.role}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 shadow-sm font-medium"
                            >
                                {isPending ? 'Saving...' : 'Save Role'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
