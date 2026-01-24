/**
 * @feature core:tenant-utils
 * @aiNote Tenant context utilities for multi-tenant isolation.
 * @security These functions enforce tenant boundaries - NEVER bypass.
 */

/**
 * @aiNote Extracts tenant slug from URL path.
 * Expected format: /app/{tenantSlug}/...
 * @businessRule Tenant context is ALWAYS derived from URL, never user input.
 */
export function getTenantSlugFromPath(pathname: string): string | null {
    const match = pathname.match(/^\/app\/([a-z0-9-]+)/);
    return match ? match[1] : null;
}

/**
 * @aiNote Validates that a user belongs to the specified tenant.
 * @security Critical for RLS - ensures cross-tenant access is blocked.
 * @businessRule User can only access their assigned tenant.
 */
export function isTenantAuthorized(
    userTenantId: string | null | undefined,
    requestedTenantId: string
): boolean {
    if (!userTenantId) return false;
    return userTenantId === requestedTenantId;
}

/**
 * @aiNote Generates a chat room ID that includes tenant scope.
 * Format: {tenantId}:{sortedUserIds}
 * @businessRule Room IDs are deterministic - same users = same room.
 */
export function generateChatRoomId(tenantId: string, userId1: string, userId2: string): string {
    const sortedIds = [userId1, userId2].sort();
    return `${tenantId}:${sortedIds[0]}:${sortedIds[1]}`;
}

/**
 * @aiNote Generates a Jitsi room name that's unique and secure.
 * @security Room names include tenant ID to prevent cross-tenant video access.
 */
export function generateJitsiRoomId(tenantId: string, orderId: string): string {
    return `talenthub-${tenantId}-${orderId}`;
}

/**
 * @aiNote Formats price from paise to INR display string.
 * @businessRule All prices stored in paise, displayed in INR.
 */
export function formatPrice(priceInPaise: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(priceInPaise / 100);
}

/**
 * @aiNote Calculates total from cart items.
 * @businessRule Total is sum of (price * quantity) for all items.
 */
export function calculateTotal(items: Array<{ price: number; quantity: number }>): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
