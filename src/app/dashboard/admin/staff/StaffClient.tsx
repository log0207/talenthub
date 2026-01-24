'use client';

import { useState, useTransition } from 'react';
import { addPlatformHR, removePlatformHR } from '../actions';

interface StaffMember {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
    is_active: boolean;
    created_at: string;
}

interface StaffClientProps {
    initialStaff: StaffMember[];
}

export default function StaffClient({ initialStaff }: StaffClientProps) {
    const [staff, setStaff] = useState(initialStaff);
    const [isPending, startTransition] = useTransition();
    const [showAddModal, setShowAddModal] = useState(false);
    const [email, setEmail] = useState('');
    const [fullName, setFullName] = useState('');
    const [error, setError] = useState('');

    const handleAddStaff = async () => {
        if (!email) {
            setError('Email is required');
            return;
        }

        startTransition(async () => {
            const result = await addPlatformHR(email, fullName);
            if (result.success) {
                setShowAddModal(false);
                setEmail('');
                setFullName('');
                setError('');
                // Refresh page to get updated list
                window.location.reload();
            } else {
                setError(result.error || 'Failed to add staff member');
            }
        });
    };

    const handleRemoveStaff = async (userId: string) => {
        if (!confirm('Are you sure you want to remove this staff member? They will be demoted to candidate role.')) return;

        startTransition(async () => {
            const result = await removePlatformHR(userId);
            if (result.success) {
                setStaff(staff.filter(s => s.id !== userId));
            }
        });
    };

    const getRoleBadge = (role: string) => {
        switch (role) {
            case 'system':
                return 'bg-purple-100 text-purple-700';
            case 'admin':
                return 'bg-violet-100 text-violet-700';
            case 'hr_admin':
                return 'bg-blue-100 text-blue-700';
            default:
                return 'bg-slate-100 text-slate-700';
        }
    };

    return (
        <div className="space-y-6">
            {/* Add Staff Button */}
            <div className="flex justify-end">
                <button
                    onClick={() => setShowAddModal(true)}
                    className="px-6 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors flex items-center gap-2"
                >
                    <span>➕</span>
                    Add Staff Member
                </button>
            </div>

            {/* Staff List */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Staff Member</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Role</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                                <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Joined</th>
                                <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {staff.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                        No staff members found. Add your first team member!
                                    </td>
                                </tr>
                            ) : (
                                staff.map((member) => (
                                    <tr key={member.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                                                    {member.full_name?.[0]?.toUpperCase() || member.email[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-900">{member.full_name || 'No Name'}</p>
                                                    <p className="text-sm text-slate-500">{member.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleBadge(member.role)}`}>
                                                {member.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${member.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {member.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-slate-500">
                                                {new Date(member.created_at).toLocaleDateString('en-GB')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                {member.role !== 'system' && (
                                                    <button
                                                        onClick={() => handleRemoveStaff(member.id)}
                                                        disabled={isPending}
                                                        className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Remove from staff"
                                                    >
                                                        🗑️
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
            </div>

            {/* Add Staff Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">Add Staff Member</h3>
                        <p className="text-sm text-slate-500 mb-4">
                            Enter the email of an existing user to promote them to HR Admin.
                        </p>

                        {error && (
                            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="user@example.com"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="John Doe"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowAddModal(false);
                                    setError('');
                                }}
                                className="flex-1 px-4 py-2 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleAddStaff}
                                disabled={isPending}
                                className="flex-1 px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors disabled:opacity-50"
                            >
                                {isPending ? 'Adding...' : 'Add Staff'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
