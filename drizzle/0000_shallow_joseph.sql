-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE TABLE "tenants" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"domain" text,
	"branding" jsonb DEFAULT '{}'::jsonb,
	"config" jsonb DEFAULT '{}'::jsonb,
	"status" text DEFAULT 'pending',
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"subscription_tier" text DEFAULT 'Free',
	"subscription_status" text DEFAULT 'active',
	"subscription_expires_at" timestamp with time zone,
	CONSTRAINT "tenants_slug_key" UNIQUE("slug"),
	CONSTRAINT "tenants_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'active'::text, 'suspended'::text]))
);
--> statement-breakpoint
ALTER TABLE "tenants" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"recruiter_id" uuid NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"location" text,
	"job_type" text,
	"salary_min" numeric,
	"salary_max" numeric,
	"skills" text[],
	"status" text DEFAULT 'active',
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "jobs_job_type_check" CHECK (job_type = ANY (ARRAY['full-time'::text, 'part-time'::text, 'contract'::text, 'internship'::text])),
	CONSTRAINT "jobs_status_check" CHECK (status = ANY (ARRAY['active'::text, 'closed'::text, 'draft'::text]))
);
--> statement-breakpoint
ALTER TABLE "jobs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "applications" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"candidate_id" uuid NOT NULL,
	"status" text DEFAULT 'pending',
	"cover_letter" text,
	"resume_url" text,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "applications_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'reviewing'::text, 'interviewing'::text, 'offered'::text, 'rejected'::text]))
);
--> statement-breakpoint
ALTER TABLE "applications" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "interviews" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"application_id" uuid NOT NULL,
	"interviewer_id" uuid NOT NULL,
	"candidate_id" uuid NOT NULL,
	"scheduled_at" timestamp with time zone NOT NULL,
	"duration_minutes" integer DEFAULT 60,
	"meeting_link" text,
	"status" text DEFAULT 'scheduled',
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "interviews_status_check" CHECK (status = ANY (ARRAY['scheduled'::text, 'completed'::text, 'cancelled'::text]))
);
--> statement-breakpoint
ALTER TABLE "interviews" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"tenant_id" uuid,
	"sender_id" uuid NOT NULL,
	"receiver_id" uuid NOT NULL,
	"content" text NOT NULL,
	"is_read" boolean DEFAULT false,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "messages" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"tenant_id" uuid,
	"email" text NOT NULL,
	"role" text DEFAULT 'candidate',
	"full_name" text,
	"avatar_url" text,
	"skills" text[],
	"experience" jsonb,
	"education" jsonb,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"verification_status" text DEFAULT 'pending',
	"verification_notes" text,
	"verified_by" uuid,
	"verified_at" timestamp with time zone,
	"resume_url" text,
	"title" text,
	"bio" text,
	"subscription_plan" text DEFAULT 'Free',
	"subscription_status" text DEFAULT 'active',
	"subscription_expires_at" timestamp with time zone,
	CONSTRAINT "profiles_role_check" CHECK (role = ANY (ARRAY['system'::text, 'admin'::text, 'hr_admin'::text, 'recruiter'::text, 'client'::text, 'candidate'::text])),
	CONSTRAINT "profiles_verification_status_check" CHECK (verification_status = ANY (ARRAY['pending'::text, 'verified'::text, 'rejected'::text]))
);
--> statement-breakpoint
ALTER TABLE "profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payment_records" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"tenant_id" uuid,
	"payer_id" uuid NOT NULL,
	"payee_id" uuid,
	"amount" numeric(10, 2) NOT NULL,
	"currency" text DEFAULT 'INR',
	"payment_type" text NOT NULL,
	"status" text DEFAULT 'pending',
	"description" text,
	"razorpay_order_id" text,
	"razorpay_payment_id" text,
	"invoice_number" text,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "payment_records_payment_type_check" CHECK (payment_type = ANY (ARRAY['subscription'::text, 'placement_fee'::text, 'commission'::text, 'bonus'::text, 'refund'::text])),
	CONSTRAINT "payment_records_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'processing'::text, 'completed'::text, 'failed'::text, 'refunded'::text]))
);
--> statement-breakpoint
ALTER TABLE "payment_records" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "recommendations" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"candidate_id" uuid NOT NULL,
	"job_id" uuid,
	"tenant_id" uuid,
	"skill_match_id" uuid,
	"recommended_by" uuid NOT NULL,
	"recommendation_type" text NOT NULL,
	"priority" text DEFAULT 'medium',
	"notes" text,
	"status" text DEFAULT 'pending',
	"expires_at" timestamp with time zone,
	"responded_at" timestamp with time zone,
	"responded_by" uuid,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "recommendations_priority_check" CHECK (priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text])),
	CONSTRAINT "recommendations_recommendation_type_check" CHECK (recommendation_type = ANY (ARRAY['interview'::text, 'hire'::text, 'general'::text, 'skill_match'::text])),
	CONSTRAINT "recommendations_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'viewed'::text, 'accepted'::text, 'declined'::text, 'expired'::text]))
);
--> statement-breakpoint
ALTER TABLE "recommendations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "skill_matches" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"candidate_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"match_score" integer NOT NULL,
	"matched_skills" text[] DEFAULT '{""}',
	"missing_skills" text[] DEFAULT '{""}',
	"status" text DEFAULT 'pending',
	"recommended_by" uuid,
	"recommended_to_tenant" uuid,
	"notes" text,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "skill_matches_candidate_id_job_id_key" UNIQUE("candidate_id","job_id"),
	CONSTRAINT "skill_matches_match_score_check" CHECK ((match_score >= 0) AND (match_score <= 100)),
	CONSTRAINT "skill_matches_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'recommended'::text, 'accepted'::text, 'rejected'::text, 'hired'::text]))
);
--> statement-breakpoint
ALTER TABLE "skill_matches" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "placements" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"candidate_id" uuid NOT NULL,
	"application_id" uuid,
	"skill_match_id" uuid,
	"placed_by" uuid NOT NULL,
	"start_date" date,
	"salary_offered" numeric(12, 2),
	"placement_fee" numeric(10, 2),
	"fee_status" text DEFAULT 'pending',
	"notes" text,
	"status" text DEFAULT 'active',
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	"updated_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "placements_job_id_candidate_id_key" UNIQUE("job_id","candidate_id"),
	CONSTRAINT "placements_fee_status_check" CHECK (fee_status = ANY (ARRAY['pending'::text, 'invoiced'::text, 'paid'::text])),
	CONSTRAINT "placements_status_check" CHECK (status = ANY (ARRAY['active'::text, 'completed'::text, 'terminated'::text]))
);
--> statement-breakpoint
ALTER TABLE "placements" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "email_logs" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"recipient_email" text NOT NULL,
	"recipient_id" uuid,
	"template_name" text NOT NULL,
	"subject" text NOT NULL,
	"status" text DEFAULT 'queued',
	"error_message" text,
	"metadata" jsonb DEFAULT '{}'::jsonb,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "email_logs_status_check" CHECK (status = ANY (ARRAY['queued'::text, 'sent'::text, 'failed'::text, 'bounced'::text]))
);
--> statement-breakpoint
ALTER TABLE "email_logs" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" uuid PRIMARY KEY DEFAULT uuid_generate_v4() NOT NULL,
	"user_id" uuid,
	"tenant_id" uuid,
	"plan" text NOT NULL,
	"amount" numeric NOT NULL,
	"currency" text DEFAULT 'INR',
	"payment_id" text,
	"order_id" text,
	"status" text DEFAULT 'pending',
	"created_at" timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
	CONSTRAINT "subscriptions_status_check" CHECK (status = ANY (ARRAY['pending'::text, 'completed'::text, 'failed'::text, 'refunded'::text]))
);
--> statement-breakpoint
ALTER TABLE "subscriptions" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_recruiter_id_fkey" FOREIGN KEY ("recruiter_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "applications" ADD CONSTRAINT "applications_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interviews" ADD CONSTRAINT "interviews_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interviews" ADD CONSTRAINT "interviews_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interviews" ADD CONSTRAINT "interviews_interviewer_id_fkey" FOREIGN KEY ("interviewer_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "interviews" ADD CONSTRAINT "interviews_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_receiver_id_fkey" FOREIGN KEY ("receiver_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_verified_by_fkey" FOREIGN KEY ("verified_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_records" ADD CONSTRAINT "payment_records_payee_id_fkey" FOREIGN KEY ("payee_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_records" ADD CONSTRAINT "payment_records_payer_id_fkey" FOREIGN KEY ("payer_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_records" ADD CONSTRAINT "payment_records_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_recommended_by_fkey" FOREIGN KEY ("recommended_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_responded_by_fkey" FOREIGN KEY ("responded_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_skill_match_id_fkey" FOREIGN KEY ("skill_match_id") REFERENCES "public"."skill_matches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recommendations" ADD CONSTRAINT "recommendations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skill_matches" ADD CONSTRAINT "skill_matches_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skill_matches" ADD CONSTRAINT "skill_matches_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skill_matches" ADD CONSTRAINT "skill_matches_recommended_by_fkey" FOREIGN KEY ("recommended_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "skill_matches" ADD CONSTRAINT "skill_matches_recommended_to_tenant_fkey" FOREIGN KEY ("recommended_to_tenant") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_application_id_fkey" FOREIGN KEY ("application_id") REFERENCES "public"."applications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_candidate_id_fkey" FOREIGN KEY ("candidate_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_job_id_fkey" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_placed_by_fkey" FOREIGN KEY ("placed_by") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_skill_match_id_fkey" FOREIGN KEY ("skill_match_id") REFERENCES "public"."skill_matches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "placements" ADD CONSTRAINT "placements_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_logs" ADD CONSTRAINT "email_logs_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_jobs_status" ON "jobs" USING btree ("status" text_ops);--> statement-breakpoint
CREATE INDEX "idx_jobs_tenant_id" ON "jobs" USING btree ("tenant_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_applications_candidate_id" ON "applications" USING btree ("candidate_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_applications_tenant_id" ON "applications" USING btree ("tenant_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_interviews_candidate_id" ON "interviews" USING btree ("candidate_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_interviews_interviewer_id" ON "interviews" USING btree ("interviewer_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_interviews_tenant_id" ON "interviews" USING btree ("tenant_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_messages_receiver_id" ON "messages" USING btree ("receiver_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_messages_sender_id" ON "messages" USING btree ("sender_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_profiles_role" ON "profiles" USING btree ("role" text_ops);--> statement-breakpoint
CREATE INDEX "idx_profiles_tenant_id" ON "profiles" USING btree ("tenant_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_profiles_verification_status" ON "profiles" USING btree ("verification_status" text_ops);--> statement-breakpoint
CREATE INDEX "idx_payment_records_payee" ON "payment_records" USING btree ("payee_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_payment_records_payer" ON "payment_records" USING btree ("payer_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_payment_records_status" ON "payment_records" USING btree ("status" text_ops);--> statement-breakpoint
CREATE INDEX "idx_recommendations_status" ON "recommendations" USING btree ("status" text_ops);--> statement-breakpoint
CREATE INDEX "idx_recommendations_tenant" ON "recommendations" USING btree ("tenant_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_skill_matches_candidate" ON "skill_matches" USING btree ("candidate_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_skill_matches_job" ON "skill_matches" USING btree ("job_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_skill_matches_status" ON "skill_matches" USING btree ("status" text_ops);--> statement-breakpoint
CREATE INDEX "idx_placements_candidate" ON "placements" USING btree ("candidate_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_placements_tenant" ON "placements" USING btree ("tenant_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_subscriptions_order_id" ON "subscriptions" USING btree ("order_id" text_ops);--> statement-breakpoint
CREATE INDEX "idx_subscriptions_tenant_id" ON "subscriptions" USING btree ("tenant_id" uuid_ops);--> statement-breakpoint
CREATE INDEX "idx_subscriptions_user_id" ON "subscriptions" USING btree ("user_id" uuid_ops);--> statement-breakpoint
CREATE POLICY "Tenants: Public Read" ON "tenants" AS PERMISSIVE FOR SELECT TO public USING (true);--> statement-breakpoint
CREATE POLICY "Tenants: System Admin Manage" ON "tenants" AS PERMISSIVE FOR ALL TO public;--> statement-breakpoint
CREATE POLICY "Tenants: Admin Update Own" ON "tenants" AS PERMISSIVE FOR UPDATE TO public;--> statement-breakpoint
CREATE POLICY "Jobs: Public/Candidates see active" ON "jobs" AS PERMISSIVE FOR SELECT TO public USING ((status = 'active'::text));--> statement-breakpoint
CREATE POLICY "Jobs: Tenant Staff see all tenant jobs" ON "jobs" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Jobs: Tenant Staff manage tenant jobs" ON "jobs" AS PERMISSIVE FOR ALL TO public;--> statement-breakpoint
CREATE POLICY "Applications: Candidates see own" ON "applications" AS PERMISSIVE FOR SELECT TO public USING ((candidate_id = auth.uid()));--> statement-breakpoint
CREATE POLICY "Applications: Tenant Staff see tenant applications" ON "applications" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Applications: Candidates insert own" ON "applications" AS PERMISSIVE FOR INSERT TO public;--> statement-breakpoint
CREATE POLICY "Applications: Tenant Staff manage applications" ON "applications" AS PERMISSIVE FOR UPDATE TO public;--> statement-breakpoint
CREATE POLICY "Interviews: Candidates see own" ON "interviews" AS PERMISSIVE FOR SELECT TO public USING ((candidate_id = auth.uid()));--> statement-breakpoint
CREATE POLICY "Interviews: Tenant Staff see tenant interviews" ON "interviews" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Interviews: Tenant Staff manage" ON "interviews" AS PERMISSIVE FOR ALL TO public;--> statement-breakpoint
CREATE POLICY "Allow All Messages Access" ON "messages" AS PERMISSIVE FOR ALL TO "authenticated" USING (true) WITH CHECK (true);--> statement-breakpoint
CREATE POLICY "Allow Admin Update Any Profile" ON "profiles" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM profiles profiles_1
  WHERE ((profiles_1.id = auth.uid()) AND (profiles_1.role = ANY (ARRAY['system'::text, 'admin'::text, 'hr_admin'::text]))))));--> statement-breakpoint
CREATE POLICY "Profiles: Users see own" ON "profiles" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Profiles: System Admins see all" ON "profiles" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Profiles: Tenant Staff see own tenant staff" ON "profiles" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Profiles: Recruiters see Global Candidates" ON "profiles" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Profiles: Users update own" ON "profiles" AS PERMISSIVE FOR UPDATE TO public;--> statement-breakpoint
CREATE POLICY "Platform Admins view all recommendations" ON "recommendations" AS PERMISSIVE FOR SELECT TO public USING (is_platform_admin());--> statement-breakpoint
CREATE POLICY "HR staff can view all recommendations" ON "recommendations" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Recruiters view recommendations for their tenant" ON "recommendations" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "HR staff can manage recommendations" ON "recommendations" AS PERMISSIVE FOR ALL TO public;--> statement-breakpoint
CREATE POLICY "Tenant staff can update recommendation status" ON "recommendations" AS PERMISSIVE FOR UPDATE TO public;--> statement-breakpoint
CREATE POLICY "Platform Admins view all matches" ON "skill_matches" AS PERMISSIVE FOR SELECT TO public USING (is_platform_admin());--> statement-breakpoint
CREATE POLICY "Candidates view own matches" ON "skill_matches" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "HR staff can view all skill matches" ON "skill_matches" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Recruiters view matches for their tenant jobs" ON "skill_matches" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "HR staff can manage skill matches" ON "skill_matches" AS PERMISSIVE FOR ALL TO public;--> statement-breakpoint
CREATE POLICY "Placements: Tenant read" ON "placements" AS PERMISSIVE FOR SELECT TO public USING (((tenant_id = get_my_tenant_id()) AND (get_my_role() = ANY (ARRAY['admin'::text, 'hr_admin'::text, 'recruiter'::text]))));--> statement-breakpoint
CREATE POLICY "Placements: Candidate read" ON "placements" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Placements: Tenant manage" ON "placements" AS PERMISSIVE FOR ALL TO public;--> statement-breakpoint
CREATE POLICY "Admin can view email logs" ON "email_logs" AS PERMISSIVE FOR SELECT TO public USING ((get_my_role() = ANY (ARRAY['system'::text, 'admin'::text])));--> statement-breakpoint
CREATE POLICY "Subscriptions: Users view own" ON "subscriptions" AS PERMISSIVE FOR SELECT TO public USING ((user_id = auth.uid()));--> statement-breakpoint
CREATE POLICY "Subscriptions: Tenant Admins view tenant's" ON "subscriptions" AS PERMISSIVE FOR SELECT TO public;--> statement-breakpoint
CREATE POLICY "Subscriptions: System insert" ON "subscriptions" AS PERMISSIVE FOR INSERT TO public;
*/