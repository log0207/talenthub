/**
 * @feature security:rbac
 * @aiNote Role-based layout guard for admin dashboard
 * @security Only system admins can access this section
 */
import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect('/auth/login');
    }

    // SECURITY: Only system and admin roles can access admin dashboard
    const allowedRoles = ['system', 'admin'];
    if (!allowedRoles.includes(session.user.role)) {
        // Redirect to appropriate dashboard based on role
        const roleRedirects: Record<string, string> = {
            candidate: '/dashboard/seeker',
            recruiter: '/dashboard/recruiter',
            hr_admin: '/dashboard/hr',
        };
        redirect(roleRedirects[session.user.role] || '/dashboard');
    }

    return <>{children}</>;
}
