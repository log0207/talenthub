/**
 * @feature security:rbac
 * @aiNote Role-based layout guard for recruiter dashboard
 * @security Only recruiter, admin, and system roles can access this section
 */
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function RecruiterLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect('/auth/login');
    }

    // SECURITY: Only recruiter-related roles can access recruiter dashboard
    const allowedRoles = ['recruiter', 'admin', 'system'];
    if (!allowedRoles.includes(session.user.role)) {
        const roleRedirects: Record<string, string> = {
            candidate: '/dashboard/seeker',
            hr_admin: '/dashboard/hr',
        };
        redirect(roleRedirects[session.user.role] || '/dashboard');
    }

    return <>{children}</>;
}
