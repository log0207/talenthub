import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
    pages: {
        signIn: '/auth/login',
    },
    callbacks: {
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user;
            const isOnDashboard = nextUrl.pathname.startsWith('/dashboard') || nextUrl.pathname.startsWith('/app');
            const isOnAuth = nextUrl.pathname.startsWith('/auth');
            const isOnAdmin = nextUrl.pathname.startsWith('/admin') || (isLoggedIn && auth.user.role === 'admin' && nextUrl.pathname.startsWith('/dashboard/admin'));

            if (isOnAuth) {
                if (isLoggedIn) {
                    // Redirect based on role
                    const role = auth.user.role;
                    if (role === 'admin' || role === 'system') return Response.redirect(new URL('/dashboard/admin', nextUrl));
                    if (role === 'candidate') return Response.redirect(new URL('/dashboard/seeker', nextUrl));
                    if (role === 'recruiter') return Response.redirect(new URL('/dashboard/recruiter', nextUrl));

                    // Fallback for legacy
                    // Default to seeker if unknown, or stay on page if allows (but likely handled by isOnDashboard checks)
                    return Response.redirect(new URL('/dashboard/seeker', nextUrl));
                }
                return true;
            }

            if (isOnDashboard) {
                if (!isLoggedIn) return false; // Redirect to login

                const role = auth.user.role;
                const path = nextUrl.pathname;

                const sharedRoutes = ['/dashboard/messages', '/dashboard/meet', '/dashboard/hr/interviews'];
                const isSharedRoute = sharedRoutes.some(route => path.startsWith(route));

                if (isSharedRoute) {
                    return true;
                }

                // Role Access Control
                // Enforce Role-Based Dashboard Access
                if (role === 'admin' || role === 'system') {
                    if (!path.startsWith('/dashboard/admin')) {
                        return Response.redirect(new URL('/dashboard/admin', nextUrl));
                    }
                } else if (role === 'candidate') {
                    if (!path.startsWith('/dashboard/seeker')) {
                        return Response.redirect(new URL('/dashboard/seeker', nextUrl));
                    }
                } else if (role === 'recruiter') {
                    if (!path.startsWith('/dashboard/recruiter')) {
                        return Response.redirect(new URL('/dashboard/recruiter', nextUrl));
                    }
                }

                return true;

                return true;
            }

            return true;
        },
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.role = (user as any).role;
                token.tenant_id = (user as any).tenant_id;
                token.tenant_slug = (user as any).tenant_slug;
            }

            // Allow updating session data
            if (trigger === "update" && session) {
                return { ...token, ...session };
            }

            return token;
        },
        async session({ session, token }) {
            if (token.sub && session.user) {
                session.user.id = token.sub;
                session.user.role = token.role as string;
                session.user.tenant_id = token.tenant_id as string;
                session.user.tenant_slug = token.tenant_slug as string;
            }
            return session;
        },
    },
    providers: [], // Providers configured in auth.ts
} satisfies NextAuthConfig;
