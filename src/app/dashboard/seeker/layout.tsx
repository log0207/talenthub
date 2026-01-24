/**
 * @feature security:rbac
 * @aiNote Role-based layout guard for job seeker dashboard
 * @security Only candidates can access this section (staff can use their own dashboards)
 */
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function SeekerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect('/auth/login');
    }

    // SECURITY: Only candidates access the seeker dashboard
    // Staff members should use their respective dashboards
    const allowedRoles = ['candidate'];
    if (!allowedRoles.includes(session.user.role)) {
        const roleRedirects: Record<string, string> = {
            recruiter: '/dashboard/recruiter',
            hr_admin: '/dashboard/hr',
            admin: '/dashboard/admin',
            system: '/dashboard/admin',
        };
        redirect(roleRedirects[session.user.role] || '/dashboard');
    }

    return <>{children}</>;
}
