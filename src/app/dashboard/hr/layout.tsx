/**
 * @feature security:rbac
 * @aiNote Role-based layout guard for HR dashboard
 * @security Only hr_admin, admin, and system roles can access this section
 */
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function HRLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect('/auth/login');
    }

    // SECURITY: Only HR-related roles can access HR dashboard
    const allowedRoles = ['hr_admin', 'admin', 'system'];
    if (!allowedRoles.includes(session.user.role)) {
        const roleRedirects: Record<string, string> = {
            candidate: '/dashboard/seeker',
            recruiter: '/dashboard/recruiter',
        };
        redirect(roleRedirects[session.user.role] || '/dashboard');
    }

    return <>{children}</>;
}
