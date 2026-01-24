import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect('/auth/login');
    }

    const { role, name } = session.user;
    const userName = name || 'User';

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Sidebar - Fixed */}
            <Sidebar role={role} />

            {/* Main Content Area */}
            <div className="md:pl-72 flex flex-col min-h-screen transition-all duration-300 ease-in-out">
                {/* Header - Sticky */}
                <DashboardHeader userName={userName} userRole={role} />

                {/* Page Content */}
                <main className="flex-1 p-6 md:p-8 overflow-x-hidden">
                    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
