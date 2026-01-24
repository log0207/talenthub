import { type NextRequest, NextResponse } from 'next/server';
import { updateSession } from './lib/supabase/middleware';

export async function middleware(request: NextRequest) {
    const url = request.nextUrl;
    const hostname = request.headers.get('host') || '';

    // Define allowed domains (localhost:3000 for verified development)
    const allowedDomains = [
        'localhost:3000',
        'talenthub.com',
        '172.29.64.1:3000',
        '192.168.10.85:3000'
    ];

    const isMainDomain = allowedDomains.includes(hostname);
    let subdomain: string | null = null;

    if (!isMainDomain) {
        const parts = hostname.split('.');
        if (hostname.includes('localhost')) {
            // e.g. tenant.localhost:3000
            if (parts.length > 1) {
                subdomain = parts[0];
            }
        } else {
            // e.g. tenant.talenthub.com
            if (parts.length > 2) {
                subdomain = parts[0];
            }
        }
    }

    // SECURITY: Block direct access to /tenant routes from main domain
    // We only want /tenant/... to be accessed via internal rewrite from a subdomain
    // EXCEPTION: Allow /_debug/tenant/[slug] in development for easier testing
    if (isMainDomain && url.pathname.startsWith('/tenant')) {
        return new NextResponse(null, { status: 404 });
    }

    // DEV DEBUG ROUTE
    if (process.env.NODE_ENV === 'development' && url.pathname.startsWith('/_debug/tenant/')) {
        // format: /_debug/tenant/[slug]/...
        const matches = url.pathname.match(/^\/_debug\/tenant\/([^\/]+)(.*)/);
        if (matches) {
            const slug = matches[1];
            const rest = matches[2];
            url.pathname = `/tenant/${slug}${rest}`;
            const response = await updateSession(request);
            response.headers.set('x-tenant-slug', slug);
            return NextResponse.rewrite(url, {
                headers: response.headers
            });
        }
    }

    // Rewrite Request if Subdomain exists
    // Exclude auth routes from rewrite to allow using the shared login page on subdomains if needed
    // BUT usually, we want auth to be tenant-aware too. 
    // If /auth is global, we skip rewrite. If /auth is tenant specific, we rewrite.
    // For now, keeping existing logic: !url.pathname.startsWith('/auth')
    if (subdomain && !url.pathname.startsWith('/auth')) {
        url.pathname = `/tenant/${subdomain}${url.pathname}`;
    }

    const response = await updateSession(request);

    if (subdomain) {
        response.headers.set('x-tenant-slug', subdomain);
        return NextResponse.rewrite(url, {
            headers: response.headers
        });
    }

    return response;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
