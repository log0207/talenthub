'use client';

/**
 * @feature core:tenant-context
 * @aiNote Provides tenant context to all components in the app tree.
 * @security Tenant is derived from URL, not user input.
 */
import { createContext, useContext, type ReactNode } from 'react';

export interface Tenant {
    id: string;
    name: string;
    slug: string;
    is_active: boolean;
}

interface TenantContextValue {
    tenant: Tenant | null;
    tenantId: string | null;
    tenantSlug: string | null;
}

const TenantContext = createContext<TenantContextValue>({
    tenant: null,
    tenantId: null,
    tenantSlug: null,
});

interface TenantProviderProps {
    children: ReactNode;
    tenant: Tenant | null;
}

/**
 * @aiNote Wraps tenant-scoped pages. Tenant data is fetched server-side.
 */
export function TenantProvider({ children, tenant }: TenantProviderProps) {
    return (
        <TenantContext.Provider
            value={{
                tenant,
                tenantId: tenant?.id ?? null,
                tenantSlug: tenant?.slug ?? null,
            }}
        >
            {children}
        </TenantContext.Provider>
    );
}

/**
 * @aiNote Hook to access current tenant context.
 * @security Always use this to get tenant info - never parse URL client-side.
 */
export function useTenant() {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error('useTenant must be used within a TenantProvider');
    }
    return context;
}
