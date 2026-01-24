import { pgTable, unique, pgPolicy, check, uuid, text, jsonb, timestamp, index, foreignKey, numeric, integer, boolean, date, pgSchema } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

const auth = pgSchema("auth");
export const users = auth.table("users", {
	id: uuid("id").primaryKey(),
});

export const tenants = pgTable("tenants", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	name: text().notNull(),
	slug: text().notNull(),
	domain: text(),
	branding: jsonb().default({}),
	config: jsonb().default({}),
	status: text().default('pending'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	subscriptionTier: text("subscription_tier").default('Free'),
	subscriptionStatus: text("subscription_status").default('active'),
	subscriptionExpiresAt: timestamp("subscription_expires_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	unique("tenants_slug_key").on(table.slug),
	pgPolicy("Tenants: Public Read", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
	pgPolicy("Tenants: System Admin Manage", { as: "permissive", for: "all", to: ["public"] }),
	pgPolicy("Tenants: Admin Update Own", { as: "permissive", for: "update", to: ["public"] }),
	check("tenants_status_check", sql`status = ANY (ARRAY['pending'::text, 'active'::text, 'suspended'::text])`),
]);

export const profiles = pgTable("profiles", {
	id: uuid().primaryKey().notNull(),
	tenantId: uuid("tenant_id"),
	email: text().notNull(),
	role: text().default('candidate'),
	fullName: text("full_name"),
	avatarUrl: text("avatar_url"),
	skills: text().array(),
	experience: jsonb(),
	education: jsonb(),
	isActive: boolean("is_active").default(true),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	verificationStatus: text("verification_status").default('pending'),
	verificationNotes: text("verification_notes"),
	verifiedBy: uuid("verified_by"),
	verifiedAt: timestamp("verified_at", { withTimezone: true, mode: 'string' }),
	resumeUrl: text("resume_url"),
	title: text(),
	bio: text(),
	subscriptionPlan: text("subscription_plan").default('Free'),
	subscriptionStatus: text("subscription_status").default('active'),
	subscriptionExpiresAt: timestamp("subscription_expires_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("idx_profiles_role").using("btree", table.role.asc().nullsLast().op("text_ops")),
	index("idx_profiles_tenant_id").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops")),
	index("idx_profiles_verification_status").using("btree", table.verificationStatus.asc().nullsLast().op("text_ops")),
	foreignKey({
		columns: [table.id],
		foreignColumns: [users.id],
		name: "profiles_id_fkey"
	}).onDelete("cascade"),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "profiles_tenant_id_fkey"
	}),
	foreignKey({
		columns: [table.verifiedBy],
		foreignColumns: [table.id],
		name: "profiles_verified_by_fkey"
	}),
	pgPolicy("Allow Admin Update Any Profile", {
		as: "permissive", for: "update", to: ["authenticated"], using: sql`(EXISTS ( SELECT 1
   FROM profiles profiles_1
  WHERE ((profiles_1.id = auth.uid()) AND (profiles_1.role = ANY (ARRAY['system'::text, 'admin'::text, 'hr_admin'::text])))))` }),
	pgPolicy("Profiles: Users see own", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Profiles: System Admins see all", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Profiles: Tenant Staff see own tenant staff", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Profiles: Recruiters see Global Candidates", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Profiles: Users update own", { as: "permissive", for: "update", to: ["public"] }),
	check("profiles_role_check", sql`role = ANY (ARRAY['system'::text, 'admin'::text, 'hr_admin'::text, 'recruiter'::text, 'client'::text, 'candidate'::text])`),
	check("profiles_verification_status_check", sql`verification_status = ANY (ARRAY['pending'::text, 'verified'::text, 'rejected'::text])`),
]);

export const jobs = pgTable("jobs", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	recruiterId: uuid("recruiter_id").notNull(),
	title: text().notNull(),
	description: text().notNull(),
	location: text(),
	jobType: text("job_type"),
	salaryMin: numeric("salary_min"),
	salaryMax: numeric("salary_max"),
	skills: text().array(),
	status: text().default('active'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_jobs_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_jobs_tenant_id").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
		columns: [table.recruiterId],
		foreignColumns: [profiles.id],
		name: "jobs_recruiter_id_fkey"
	}),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "jobs_tenant_id_fkey"
	}),
	pgPolicy("Jobs: Public/Candidates see active", { as: "permissive", for: "select", to: ["public"], using: sql`(status = 'active'::text)` }),
	pgPolicy("Jobs: Tenant Staff see all tenant jobs", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Jobs: Tenant Staff manage tenant jobs", { as: "permissive", for: "all", to: ["public"] }),
	check("jobs_job_type_check", sql`job_type = ANY (ARRAY['full-time'::text, 'part-time'::text, 'contract'::text, 'internship'::text])`),
	check("jobs_status_check", sql`status = ANY (ARRAY['active'::text, 'closed'::text, 'draft'::text])`),
]);

export const applications = pgTable("applications", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	jobId: uuid("job_id").notNull(),
	candidateId: uuid("candidate_id").notNull(),
	status: text().default('pending'),
	coverLetter: text("cover_letter"),
	resumeUrl: text("resume_url"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_applications_candidate_id").using("btree", table.candidateId.asc().nullsLast().op("uuid_ops")),
	index("idx_applications_tenant_id").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
		columns: [table.candidateId],
		foreignColumns: [profiles.id],
		name: "applications_candidate_id_fkey"
	}),
	foreignKey({
		columns: [table.jobId],
		foreignColumns: [jobs.id],
		name: "applications_job_id_fkey"
	}),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "applications_tenant_id_fkey"
	}),
	pgPolicy("Applications: Candidates see own", { as: "permissive", for: "select", to: ["public"], using: sql`(candidate_id = auth.uid())` }),
	pgPolicy("Applications: Tenant Staff see tenant applications", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Applications: Candidates insert own", { as: "permissive", for: "insert", to: ["public"] }),
	pgPolicy("Applications: Tenant Staff manage applications", { as: "permissive", for: "update", to: ["public"] }),
	check("applications_status_check", sql`status = ANY (ARRAY['pending'::text, 'reviewing'::text, 'interviewing'::text, 'offered'::text, 'rejected'::text])`),
]);

export const interviews = pgTable("interviews", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	applicationId: uuid("application_id").notNull(),
	interviewerId: uuid("interviewer_id").notNull(),
	candidateId: uuid("candidate_id").notNull(),
	scheduledAt: timestamp("scheduled_at", { withTimezone: true, mode: 'string' }).notNull(),
	durationMinutes: integer("duration_minutes").default(60),
	meetingLink: text("meeting_link"),
	status: text().default('scheduled'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_interviews_candidate_id").using("btree", table.candidateId.asc().nullsLast().op("uuid_ops")),
	index("idx_interviews_interviewer_id").using("btree", table.interviewerId.asc().nullsLast().op("uuid_ops")),
	index("idx_interviews_tenant_id").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
		columns: [table.applicationId],
		foreignColumns: [applications.id],
		name: "interviews_application_id_fkey"
	}),
	foreignKey({
		columns: [table.candidateId],
		foreignColumns: [profiles.id],
		name: "interviews_candidate_id_fkey"
	}),
	foreignKey({
		columns: [table.interviewerId],
		foreignColumns: [profiles.id],
		name: "interviews_interviewer_id_fkey"
	}),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "interviews_tenant_id_fkey"
	}),
	pgPolicy("Interviews: Candidates see own", { as: "permissive", for: "select", to: ["public"], using: sql`(candidate_id = auth.uid())` }),
	pgPolicy("Interviews: Tenant Staff see tenant interviews", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Interviews: Tenant Staff manage", { as: "permissive", for: "all", to: ["public"] }),
	check("interviews_status_check", sql`status = ANY (ARRAY['scheduled'::text, 'completed'::text, 'cancelled'::text])`),
]);

export const messages = pgTable("messages", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	tenantId: uuid("tenant_id"),
	senderId: uuid("sender_id").notNull(),
	receiverId: uuid("receiver_id").notNull(),
	content: text().notNull(),
	isRead: boolean("is_read").default(false),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_messages_receiver_id").using("btree", table.receiverId.asc().nullsLast().op("uuid_ops")),
	index("idx_messages_sender_id").using("btree", table.senderId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
		columns: [table.receiverId],
		foreignColumns: [profiles.id],
		name: "messages_receiver_id_fkey"
	}),
	foreignKey({
		columns: [table.senderId],
		foreignColumns: [profiles.id],
		name: "messages_sender_id_fkey"
	}),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "messages_tenant_id_fkey"
	}),
	pgPolicy("Allow All Messages Access", { as: "permissive", for: "all", to: ["authenticated"], using: sql`true`, withCheck: sql`true` }),
]);

export const paymentRecords = pgTable("payment_records", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	tenantId: uuid("tenant_id"),
	payerId: uuid("payer_id").notNull(),
	payeeId: uuid("payee_id"),
	amount: numeric({ precision: 10, scale: 2 }).notNull(),
	currency: text().default('INR'),
	paymentType: text("payment_type").notNull(),
	status: text().default('pending'),
	description: text(),
	razorpayOrderId: text("razorpay_order_id"),
	razorpayPaymentId: text("razorpay_payment_id"),
	invoiceNumber: text("invoice_number"),
	metadata: jsonb().default({}),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_payment_records_payee").using("btree", table.payeeId.asc().nullsLast().op("uuid_ops")),
	index("idx_payment_records_payer").using("btree", table.payerId.asc().nullsLast().op("uuid_ops")),
	index("idx_payment_records_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	foreignKey({
		columns: [table.payeeId],
		foreignColumns: [profiles.id],
		name: "payment_records_payee_id_fkey"
	}),
	foreignKey({
		columns: [table.payerId],
		foreignColumns: [profiles.id],
		name: "payment_records_payer_id_fkey"
	}),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "payment_records_tenant_id_fkey"
	}),
	check("payment_records_payment_type_check", sql`payment_type = ANY (ARRAY['subscription'::text, 'placement_fee'::text, 'commission'::text, 'bonus'::text, 'refund'::text])`),
	check("payment_records_status_check", sql`status = ANY (ARRAY['pending'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'refunded'::text])`),
]);

export const recommendations = pgTable("recommendations", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	candidateId: uuid("candidate_id").notNull(),
	jobId: uuid("job_id"),
	tenantId: uuid("tenant_id"),
	skillMatchId: uuid("skill_match_id"),
	recommendedBy: uuid("recommended_by").notNull(),
	recommendationType: text("recommendation_type").notNull(),
	priority: text().default('medium'),
	notes: text(),
	status: text().default('pending'),
	expiresAt: timestamp("expires_at", { withTimezone: true, mode: 'string' }),
	respondedAt: timestamp("responded_at", { withTimezone: true, mode: 'string' }),
	respondedBy: uuid("responded_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_recommendations_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_recommendations_tenant").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
		columns: [table.candidateId],
		foreignColumns: [profiles.id],
		name: "recommendations_candidate_id_fkey"
	}),
	foreignKey({
		columns: [table.jobId],
		foreignColumns: [jobs.id],
		name: "recommendations_job_id_fkey"
	}),
	foreignKey({
		columns: [table.recommendedBy],
		foreignColumns: [profiles.id],
		name: "recommendations_recommended_by_fkey"
	}),
	foreignKey({
		columns: [table.respondedBy],
		foreignColumns: [profiles.id],
		name: "recommendations_responded_by_fkey"
	}),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "recommendations_tenant_id_fkey"
	}),
	pgPolicy("Platform Admins view all recommendations", { as: "permissive", for: "select", to: ["public"], using: sql`is_platform_admin()` }),
	pgPolicy("HR staff can view all recommendations", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Recruiters view recommendations for their tenant", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("HR staff can manage recommendations", { as: "permissive", for: "all", to: ["public"] }),
	pgPolicy("Tenant staff can update recommendation status", { as: "permissive", for: "update", to: ["public"] }),
	check("recommendations_priority_check", sql`priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text])`),
	check("recommendations_recommendation_type_check", sql`recommendation_type = ANY (ARRAY['interview'::text, 'hire'::text, 'general'::text, 'skill_match'::text])`),
	check("recommendations_status_check", sql`status = ANY (ARRAY['pending'::text, 'viewed'::text, 'accepted'::text, 'declined'::text, 'expired'::text])`),
]);

export const skillMatches = pgTable("skill_matches", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	candidateId: uuid("candidate_id").notNull(),
	jobId: uuid("job_id").notNull(),
	matchScore: integer("match_score").notNull(),
	matchedSkills: text("matched_skills").array().default([""]),
	missingSkills: text("missing_skills").array().default([""]),
	status: text().default('pending'),
	recommendedBy: uuid("recommended_by"),
	recommendedToTenant: uuid("recommended_to_tenant"),
	notes: text(),
	reviewedAt: timestamp("reviewed_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_skill_matches_candidate").using("btree", table.candidateId.asc().nullsLast().op("uuid_ops")),
	index("idx_skill_matches_job").using("btree", table.jobId.asc().nullsLast().op("uuid_ops")),
	index("idx_skill_matches_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	foreignKey({
		columns: [table.candidateId],
		foreignColumns: [profiles.id],
		name: "skill_matches_candidate_id_fkey"
	}),
	foreignKey({
		columns: [table.jobId],
		foreignColumns: [jobs.id],
		name: "skill_matches_job_id_fkey"
	}),
	foreignKey({
		columns: [table.recommendedBy],
		foreignColumns: [profiles.id],
		name: "skill_matches_recommended_by_fkey"
	}),
	foreignKey({
		columns: [table.recommendedToTenant],
		foreignColumns: [tenants.id],
		name: "skill_matches_recommended_to_tenant_fkey"
	}),
	unique("skill_matches_candidate_id_job_id_key").on(table.candidateId, table.jobId),
	pgPolicy("Platform Admins view all matches", { as: "permissive", for: "select", to: ["public"], using: sql`is_platform_admin()` }),
	pgPolicy("Candidates view own matches", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("HR staff can view all skill matches", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Recruiters view matches for their tenant jobs", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("HR staff can manage skill matches", { as: "permissive", for: "all", to: ["public"] }),
	check("skill_matches_match_score_check", sql`(match_score >= 0) AND (match_score <= 100)`),
	check("skill_matches_status_check", sql`status = ANY (ARRAY['pending'::text, 'recommended'::text, 'accepted'::text, 'rejected'::text, 'hired'::text])`),
]);

// Note: circular dependency with skillMatches and recommendations was tricky, but placements is last.
// Recommendations referenced skillMatches.id at line 299 in original.
// We should check recommendations FK to skillMatches.
// Recommendations (table) -[FK]-> SkillMatches. 
// SkillMatches (table) -[FK]-> Jobs, Profiles.
// So Recommendations AFTER SkillMatches?
// Wait, recommendations referenced skillMatchId.
// I placed recommendations BEFORE skillMatches in my list above (step 9 vs 10).
// If recommendations references skillMatches, skillMatches must be defined first.
// I will move skillMatches BEFORE recommendations.

export const placements = pgTable("placements", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	jobId: uuid("job_id").notNull(),
	candidateId: uuid("candidate_id").notNull(),
	applicationId: uuid("application_id"),
	skillMatchId: uuid("skill_match_id"),
	placedBy: uuid("placed_by").notNull(),
	startDate: date("start_date"),
	salaryOffered: numeric("salary_offered", { precision: 12, scale: 2 }),
	placementFee: numeric("placement_fee", { precision: 10, scale: 2 }),
	feeStatus: text("fee_status").default('pending'),
	notes: text(),
	status: text().default('active'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_placements_candidate").using("btree", table.candidateId.asc().nullsLast().op("uuid_ops")),
	index("idx_placements_tenant").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
		columns: [table.applicationId],
		foreignColumns: [applications.id],
		name: "placements_application_id_fkey"
	}),
	foreignKey({
		columns: [table.candidateId],
		foreignColumns: [profiles.id],
		name: "placements_candidate_id_fkey"
	}),
	foreignKey({
		columns: [table.jobId],
		foreignColumns: [jobs.id],
		name: "placements_job_id_fkey"
	}),
	foreignKey({
		columns: [table.placedBy],
		foreignColumns: [profiles.id],
		name: "placements_placed_by_fkey"
	}),
	foreignKey({
		columns: [table.skillMatchId],
		foreignColumns: [skillMatches.id],
		name: "placements_skill_match_id_fkey"
	}),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "placements_tenant_id_fkey"
	}),
	unique("placements_job_id_candidate_id_key").on(table.jobId, table.candidateId),
	pgPolicy("Placements: Tenant read", { as: "permissive", for: "select", to: ["public"], using: sql`((tenant_id = get_my_tenant_id()) AND (get_my_role() = ANY (ARRAY['admin'::text, 'hr_admin'::text, 'recruiter'::text])))` }),
	pgPolicy("Placements: Candidate read", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Placements: Tenant manage", { as: "permissive", for: "all", to: ["public"] }),
	check("placements_fee_status_check", sql`fee_status = ANY (ARRAY['pending'::text, 'invoiced'::text, 'paid'::text])`),
	check("placements_status_check", sql`status = ANY (ARRAY['active'::text, 'completed'::text, 'terminated'::text])`),
]);

export const emailLogs = pgTable("email_logs", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	recipientEmail: text("recipient_email").notNull(),
	recipientId: uuid("recipient_id"),
	templateName: text("template_name").notNull(),
	subject: text().notNull(),
	status: text().default('queued'),
	errorMessage: text("error_message"),
	metadata: jsonb().default({}),
	sentAt: timestamp("sent_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	foreignKey({
		columns: [table.recipientId],
		foreignColumns: [profiles.id],
		name: "email_logs_recipient_id_fkey"
	}),
	pgPolicy("Admin can view email logs", { as: "permissive", for: "select", to: ["public"], using: sql`(get_my_role() = ANY (ARRAY['system'::text, 'admin'::text]))` }),
	check("email_logs_status_check", sql`status = ANY (ARRAY['queued'::text, 'sent'::text, 'failed'::text, 'bounced'::text])`),
]);

export const subscriptions = pgTable("subscriptions", {
	id: uuid().default(sql`uuid_generate_v4()`).primaryKey().notNull(),
	userId: uuid("user_id"),
	tenantId: uuid("tenant_id"),
	plan: text().notNull(),
	amount: numeric().notNull(),
	currency: text().default('INR'),
	paymentId: text("payment_id"),
	orderId: text("order_id"),
	status: text().default('pending'),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).default(sql`timezone('utc'::text, now())`).notNull(),
}, (table) => [
	index("idx_subscriptions_order_id").using("btree", table.orderId.asc().nullsLast().op("text_ops")),
	index("idx_subscriptions_tenant_id").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops")),
	index("idx_subscriptions_user_id").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
		columns: [table.tenantId],
		foreignColumns: [tenants.id],
		name: "subscriptions_tenant_id_fkey"
	}),
	foreignKey({
		columns: [table.userId],
		foreignColumns: [profiles.id],
		name: "subscriptions_user_id_fkey"
	}),
	pgPolicy("Subscriptions: Users view own", { as: "permissive", for: "select", to: ["public"], using: sql`(user_id = auth.uid())` }),
	pgPolicy("Subscriptions: Tenant Admins view tenant's", { as: "permissive", for: "select", to: ["public"] }),
	pgPolicy("Subscriptions: System insert", { as: "permissive", for: "insert", to: ["public"] }),
	check("subscriptions_status_check", sql`status = ANY (ARRAY['pending'::text, 'completed'::text, 'failed'::text, 'refunded'::text])`),
]);
