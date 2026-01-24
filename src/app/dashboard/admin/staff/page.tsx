import { getPlatformHRStaff } from '../actions';
import StaffClient from './StaffClient';
import Link from 'next/link';

export default async function StaffPage() {
    const { staff, error } = await getPlatformHRStaff();

    if (error) {
        return (
            <div className="p-6 md:p-8 max-w-6xl mx-auto">
                <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                    <p className="text-red-600">Error loading staff: {error}</p>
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
                        <span>Staff</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900">Platform HR Staff 👥</h1>
                    <p className="text-slate-500 mt-1">Manage platform HR team members</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-violet-600">{staff.length}</p>
                    <p className="text-sm text-slate-500">Team Members</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center text-white text-lg">
                        👑
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">
                        {staff.filter(s => s.role === 'system').length}
                    </p>
                    <p className="text-sm text-slate-500">System Admins</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-lg">
                        🛡️
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">
                        {staff.filter(s => s.role === 'admin').length}
                    </p>
                    <p className="text-sm text-slate-500">Admins</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md transition-all">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-lg">
                        👔
                    </div>
                    <p className="text-2xl font-bold text-slate-900 mt-3">
                        {staff.filter(s => s.role === 'hr_admin').length}
                    </p>
                    <p className="text-sm text-slate-500">HR Admins</p>
                </div>
            </div>

            {/* Client Component */}
            <StaffClient initialStaff={staff} />
        </div>
    );
}
