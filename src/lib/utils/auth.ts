/**
 * @feature core:auth-utils
 * @aiNote Authentication helper functions for HR SaaS platform.
 * @security Role hierarchy determines permission levels.
 */

export type UserRole =
    | 'system'      // Super Admin - platform owner, highest authority
    | 'admin'       // Tenant Admin - manages their organization
    | 'hr_admin'    // HR Admin - gatekeeper between recruiters and candidates
    | 'recruiter'   // Recruiter - limited candidate view, needs HR approval
    | 'client'      // Client/Hiring Company - posts job requirements
    | 'candidate'   // Candidate/Job Seeker - uploads resume, attends interviews
    | 'provider'    // Service Provider (legacy)
    | 'subscriber'; // Basic user (legacy)

/**
 * @aiNote Role hierarchy for permission checks.
 * Higher number = more permissions.
 * system > admin > hr_admin > recruiter > client > candidate > subscriber
 */
const ROLE_HIERARCHY: Record<UserRole, number> = {
    system: 100,     // Platform owner - can do everything
    admin: 80,       // Tenant admin - manages their org
    hr_admin: 60,    // HR Admin - gatekeeper, can approve requests
    recruiter: 40,   // Recruiter - limited candidate access
    client: 30,      // Hiring company - job posting
    candidate: 20,   // Job seeker
    provider: 20,    // Legacy: service provider
    subscriber: 10,  // Legacy: basic user
};

/**
 * @aiNote Role display names for UI
 */
export const ROLE_LABELS: Record<UserRole, string> = {
    system: 'Super Admin',
    admin: 'Admin',
    hr_admin: 'HR Admin',
    recruiter: 'Recruiter',
    client: 'Client',
    candidate: 'Candidate',
    provider: 'Provider',
    subscriber: 'User',
};

/**
 * @aiNote Role badge colors for UI
 */
export const ROLE_COLORS: Record<UserRole, string> = {
    system: 'bg-red-500/20 text-red-400 border-red-500/30',
    admin: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    hr_admin: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    recruiter: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    client: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    candidate: 'bg-green-500/20 text-green-400 border-green-500/30',
    provider: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    subscriber: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
};

/**
 * @aiNote Checks if a user has at least the required role level.
 * @security Used for role-based access control.
 */
export function hasRole(userRole: UserRole, requiredRole: UserRole): boolean {
    return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

/**
 * @aiNote Checks if user can perform admin-level actions.
 */
export function isAdmin(role: UserRole): boolean {
    return role === 'admin' || role === 'system';
}

/**
 * @aiNote Checks if user is the platform super admin.
 */
export function isSystemAdmin(role: UserRole): boolean {
    return role === 'system';
}

/**
 * @aiNote Checks if user can manage HR functions (approve requests, verify resumes).
 */
export function isHRAdmin(role: UserRole): boolean {
    return role === 'hr_admin' || role === 'admin' || role === 'system';
}

/**
 * @aiNote Checks if user is a recruiter.
 */
export function isRecruiter(role: UserRole): boolean {
    return role === 'recruiter';
}

/**
 * @aiNote Checks if user is a client (hiring company).
 */
export function isClient(role: UserRole): boolean {
    return role === 'client';
}

/**
 * @aiNote Checks if user is a candidate/job seeker.
 */
export function isCandidate(role: UserRole): boolean {
    return role === 'candidate';
}

/**
 * @aiNote Checks if user can create services (providers and admins).
 */
export function canCreateService(role: UserRole): boolean {
    return hasRole(role, 'provider');
}

/**
 * @aiNote Checks if user can view candidate personal information.
 * Only HR Admins and above can see candidate personal info.
 * Recruiters cannot access this.
 */
export function canViewCandidatePersonalInfo(role: UserRole): boolean {
    return isHRAdmin(role);
}

/**
 * @aiNote Checks if user can directly contact candidates.
 * Only HR Admins and above can contact candidates directly.
 */
export function canContactCandidate(role: UserRole): boolean {
    return isHRAdmin(role);
}

/**
 * @aiNote Checks if user can schedule interviews.
 * Only HR Admins and above can schedule interviews.
 * Recruiters can only request interviews.
 */
export function canScheduleInterview(role: UserRole): boolean {
    return isHRAdmin(role);
}

/**
 * @aiNote Checks if user can approve recruiter requests.
 */
export function canApproveRequests(role: UserRole): boolean {
    return isHRAdmin(role);
}

/**
 * @aiNote Checks if user can manage platform-wide settings.
 */
export function canManagePlatform(role: UserRole): boolean {
    return isSystemAdmin(role);
}

/**
 * @aiNote Checks if user can manage tenants.
 */
export function canManageTenants(role: UserRole): boolean {
    return isSystemAdmin(role);
}

/**
 * @aiNote Checks if user can view across all tenants.
 */
export function canViewAllTenants(role: UserRole): boolean {
    return isSystemAdmin(role);
}

/**
 * @aiNote Get allowed portal routes based on role.
 */
export function getAllowedPortals(role: UserRole): string[] {
    const portals: string[] = [];

    if (isSystemAdmin(role)) {
        portals.push('/admin'); // Super Admin portal
    }
    if (isAdmin(role)) {
        portals.push('/admin'); // Admin portal
    }
    if (isHRAdmin(role)) {
        portals.push('/hr'); // HR portal
    }
    if (isRecruiter(role)) {
        portals.push('/recruiter'); // Recruiter portal
    }
    if (isClient(role)) {
        portals.push('/client'); // Client portal
    }
    if (isCandidate(role)) {
        portals.push('/app'); // Candidate app
    }

    // Everyone gets app access
    if (!portals.includes('/app')) {
        portals.push('/app');
    }

    return portals;
}

/**
 * @aiNote Get the default landing page for a role.
 */
export function getDefaultPortal(role: UserRole): string {
    switch (role) {
        case 'system':
        case 'admin':
            return '/admin';
        case 'hr_admin':
            return '/hr/dashboard';
        case 'recruiter':
            return '/recruiter/dashboard';
        case 'client':
            return '/client/dashboard';
        case 'candidate':
            return '/app';
        default:
            return '/app';
    }
}

/**
 * @aiNote Audit log action types for consistency.
 */
export const AUDIT_ACTIONS = {
    // Auth
    LOGIN: 'auth.login',
    LOGOUT: 'auth.logout',
    REGISTER: 'auth.register',
    PASSWORD_RESET: 'auth.password_reset',

    // Orders & Payments
    ORDER_CREATED: 'order.created',
    ORDER_PAID: 'order.paid',
    ORDER_CANCELLED: 'order.cancelled',
    PAYMENT_RECEIVED: 'payment.received',
    PAYMENT_FAILED: 'payment.failed',

    // Services
    SERVICE_CREATED: 'service.created',
    SERVICE_UPDATED: 'service.updated',
    SERVICE_DELETED: 'service.deleted',

    // User Management
    USER_SUSPENDED: 'user.suspended',
    USER_ACTIVATED: 'user.activated',
    USER_APPROVED: 'user.approved',
    USER_REJECTED: 'user.rejected',
    ROLE_CHANGED: 'user.role_changed',

    // Tenant Management
    TENANT_CREATED: 'tenant.created',
    TENANT_SUSPENDED: 'tenant.suspended',
    TENANT_ACTIVATED: 'tenant.activated',

    // HR Workflow
    CANDIDATE_VERIFIED: 'candidate.verified',
    CANDIDATE_REJECTED: 'candidate.rejected',
    INTERVIEW_REQUESTED: 'interview.requested',
    INTERVIEW_APPROVED: 'interview.approved',
    INTERVIEW_REJECTED: 'interview.rejected',
    INTERVIEW_SCHEDULED: 'interview.scheduled',
    INTERVIEW_COMPLETED: 'interview.completed',

    // Jobs & Placements
    JOB_CREATED: 'job.created',
    JOB_UPDATED: 'job.updated',
    JOB_CLOSED: 'job.closed',
    APPLICATION_SUBMITTED: 'application.submitted',
    PLACEMENT_MADE: 'placement.made',
    PLACEMENT_VALIDATED: 'placement.validated',
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];
