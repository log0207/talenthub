/**
 * @feature core:validation
 * @aiNote Zod schemas for input validation. Used across API routes and forms.
 * @security All user input MUST be validated before database operations.
 */
import { z } from 'zod';

// ============================================
// Common Schemas
// ============================================

export const uuidSchema = z.string().uuid('Invalid ID format');

// ============================================
// Auth Schemas
// ============================================

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
    role: z.enum(['candidate', 'recruiter']).default('candidate'),
});

// ============================================
// Tenant Schemas
// ============================================

export const tenantSlugSchema = z
    .string()
    .min(3, 'Slug must be at least 3 characters')
    .max(50, 'Slug must be at most 50 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens');

export const createTenantSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    slug: tenantSlugSchema,
});

export const onboardingSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters'),
    organizationName: z.string().min(2, 'Organization name must be at least 2 characters'),
    slug: tenantSlugSchema,
});

// ============================================
// Job Schemas
// ============================================

export const jobTypeSchema = z.enum(['full-time', 'part-time', 'contract', 'remote', 'internship']);

export const createJobSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title too long'),
    location: z.string().min(2, 'Location must be at least 2 characters').max(100, 'Location too long'),
    job_type: jobTypeSchema,
    description: z.string().min(50, 'Description must be at least 50 characters').max(10000, 'Description too long'),
    salary_min: z.number().int().positive().optional().nullable(),
    salary_max: z.number().int().positive().optional().nullable(),
    skills: z.array(z.string().max(50)).max(20, 'Maximum 20 skills allowed'),
});

export const updateJobSchema = createJobSchema.partial();

export const jobStatusSchema = z.enum(['active', 'closed', 'draft']);

// ============================================
// Application Schemas
// ============================================

export const applicationStatusSchema = z.enum([
    'pending',
    'reviewing',
    'interviewing',
    'offered',
    'accepted',
    'rejected',
    'withdrawn'
]);

export const applyToJobSchema = z.object({
    jobId: uuidSchema,
    cover_letter: z.string().max(5000, 'Cover letter too long').optional(),
});

// ============================================
// Interview Schemas
// ============================================

export const meetingTypeSchema = z.enum(['video', 'phone', 'in_person']);

export const interviewStatusSchema = z.enum([
    'scheduled',
    'completed',
    'cancelled',
    'rescheduled',
    'no_show',
    'in_progress'
]);

export const scheduleInterviewSchema = z.object({
    candidateId: uuidSchema,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
    time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format (HH:MM)'),
    duration: z.number().int().min(15).max(180).default(30),
    meetingType: meetingTypeSchema,
    notes: z.string().max(1000).optional(),
    jobId: uuidSchema.optional(),
});

export const rescheduleInterviewSchema = z.object({
    interviewId: uuidSchema,
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
    time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
});

export const interviewFeedbackSchema = z.object({
    rating: z.number().int().min(1).max(5),
    notes: z.string().max(2000),
    recommendation: z.enum(['hire', 'reject', 'maybe']),
});

// ============================================
// Placement Schemas
// ============================================

export const placementStatusSchema = z.enum(['active', 'completed', 'cancelled', 'on_hold']);

export const createPlacementSchema = z.object({
    job_id: z.string().uuid(),
    candidate_id: z.string().uuid(),
    application_id: z.string().uuid().optional(),
    skill_match_id: z.string().uuid().optional(),
    start_date: z.string().optional(), // ISO string
    salary_offered: z.number().positive().optional(),
    placement_fee: z.number().positive().optional(),
    notes: z.string().max(2000).optional(),
});

// ============================================
// Service Schemas
// ============================================

/**
 * @businessRule Prices are stored in paise (₹100 = 10000 paise)
 * @aiNote Never display raw price to user - always divide by 100 for INR
 */
export const createServiceSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    description: z.string().optional(),
    price: z.number().int().positive('Price must be a positive integer (in paise)'),
});

export const updateServiceSchema = createServiceSchema.partial();

// ============================================
// Order Schemas
// ============================================

export const orderStatusSchema = z.enum(['created', 'paid', 'fulfilled', 'closed', 'cancelled']);

export const createOrderSchema = z.object({
    serviceId: z.string().uuid('Invalid service ID'),
});

// ============================================
// Payment Schemas
// ============================================

export const paymentStatusSchema = z.enum(['pending', 'completed', 'failed', 'refunded']);
export const paymentTypeSchema = z.enum(['subscription', 'placement_fee', 'service', 'other']);

/**
 * @security Razorpay webhook payload - MUST verify HMAC before processing
 * @aiNote This is the structure received from Razorpay webhooks
 */
export const razorpayWebhookSchema = z.object({
    event: z.string(),
    payload: z.object({
        payment: z.object({
            entity: z.object({
                id: z.string(),
                order_id: z.string(),
                amount: z.number(),
                status: z.string(),
            }),
        }),
    }),
});

export const createPaymentRecordSchema = z.object({
    tenant_id: z.string().uuid().optional(),
    payer_id: z.string().uuid('Invalid payer ID'),
    payee_id: z.string().uuid().optional(),
    amount: z.number().positive('Amount must be positive'),
    payment_type: paymentTypeSchema,
    description: z.string().max(500).optional(),
});

// ============================================
// Message Schemas
// ============================================

export const sendMessageSchema = z.object({
    receiverId: z.string().uuid('Invalid receiver ID'),
    content: z.string().min(1, 'Message cannot be empty').max(5000, 'Message too long'),
});

export const searchQuerySchema = z.string().min(2, 'Search query must be at least 2 characters').max(100);

// ============================================
// HR / Verification Schemas
// ============================================

export const verifyCandidateSchema = z.object({
    candidateId: z.string().uuid(),
    action: z.enum(['approve', 'reject']),
    notes: z.string().max(1000).optional(),
});

// ============================================
// Skill Match Schemas
// ============================================

export const matchStatusSchema = z.enum(['pending', 'reviewed', 'accepted', 'rejected', 'hired']);

export const saveSkillMatchSchema = z.object({
    candidate_id: z.string().uuid(),
    job_id: z.string().uuid(),
    match_score: z.number().min(0).max(100),
    matched_skills: z.array(z.string()),
    missing_skills: z.array(z.string()),
    notes: z.string().max(1000).optional(),
});

// ============================================
// Recommendation Schemas
// ============================================

export const recommendationTypeSchema = z.enum(['job_match', 'general', 'urgent', 'featured']);
export const recommendationStatusSchema = z.enum(['pending', 'accepted', 'declined', 'expired']);
export const prioritySchema = z.enum(['low', 'medium', 'high']);

export const createRecommendationSchema = z.object({
    candidate_id: z.string().uuid(),
    job_id: z.string().uuid().optional(),
    tenant_id: z.string().uuid().optional(),
    skill_match_id: z.string().uuid().optional(),
    recommendation_type: recommendationTypeSchema,
    priority: prioritySchema.optional(),
    notes: z.string().max(2000).optional(),
});

export const respondRecommendationSchema = z.object({
    recommendationId: z.string().uuid(),
    response: z.enum(['accepted', 'declined']),
});

// ============================================
// User/Role Schemas
// ============================================

export const roleSchema = z.enum(['system', 'admin', 'hr_admin', 'recruiter', 'client', 'candidate']);

export const addPlatformHRSchema = z.object({
    email: z.string().email('Invalid email'),
    fullName: z.string().min(2, 'Name must be at least 2 characters').max(100),
});

export const getUsersFilterSchema = z.object({
    role: z.string().optional(),
    verification_status: z.string().optional(),
    search: z.string().max(100).optional(),
    page: z.number().int().positive().optional(),
    limit: z.number().int().min(1).max(100).optional(),
}).optional();

// ============================================
// Type Exports
// ============================================

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type ApplyToJobInput = z.infer<typeof applyToJobSchema>;
export type ScheduleInterviewInput = z.infer<typeof scheduleInterviewSchema>;
export type CreatePlacementInput = z.infer<typeof createPlacementSchema>;
export type CreateRecommendationInput = z.infer<typeof createRecommendationSchema>;
export type SaveSkillMatchInput = z.infer<typeof saveSkillMatchSchema>;
export type CreatePaymentRecordInput = z.infer<typeof createPaymentRecordSchema>;
