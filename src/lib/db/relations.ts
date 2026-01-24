import { relations } from "drizzle-orm/relations";
import { profiles, jobs, tenants, applications, interviews, messages, users, paymentRecords, recommendations, skillMatches, placements, emailLogs, subscriptions } from "./schema";

export const jobsRelations = relations(jobs, ({ one, many }) => ({
	profile: one(profiles, {
		fields: [jobs.recruiterId],
		references: [profiles.id]
	}),
	tenant: one(tenants, {
		fields: [jobs.tenantId],
		references: [tenants.id]
	}),
	applications: many(applications),
	recommendations: many(recommendations),
	skillMatches: many(skillMatches),
	placements: many(placements),
}));

export const profilesRelations = relations(profiles, ({ one, many }) => ({
	jobs: many(jobs),
	applications: many(applications),
	interviews_candidateId: many(interviews, {
		relationName: "interviews_candidateId_profiles_id"
	}),
	interviews_interviewerId: many(interviews, {
		relationName: "interviews_interviewerId_profiles_id"
	}),
	messages_receiverId: many(messages, {
		relationName: "messages_receiverId_profiles_id"
	}),
	messages_senderId: many(messages, {
		relationName: "messages_senderId_profiles_id"
	}),
	user: one(users, {
		fields: [profiles.id],
		references: [users.id]
	}),
	tenant: one(tenants, {
		fields: [profiles.tenantId],
		references: [tenants.id]
	}),
	profile: one(profiles, {
		fields: [profiles.verifiedBy],
		references: [profiles.id],
		relationName: "profiles_verifiedBy_profiles_id"
	}),
	profiles: many(profiles, {
		relationName: "profiles_verifiedBy_profiles_id"
	}),
	paymentRecords_payeeId: many(paymentRecords, {
		relationName: "paymentRecords_payeeId_profiles_id"
	}),
	paymentRecords_payerId: many(paymentRecords, {
		relationName: "paymentRecords_payerId_profiles_id"
	}),
	recommendations_candidateId: many(recommendations, {
		relationName: "recommendations_candidateId_profiles_id"
	}),
	recommendations_recommendedBy: many(recommendations, {
		relationName: "recommendations_recommendedBy_profiles_id"
	}),
	recommendations_respondedBy: many(recommendations, {
		relationName: "recommendations_respondedBy_profiles_id"
	}),
	skillMatches_candidateId: many(skillMatches, {
		relationName: "skillMatches_candidateId_profiles_id"
	}),
	skillMatches_recommendedBy: many(skillMatches, {
		relationName: "skillMatches_recommendedBy_profiles_id"
	}),
	placements_candidateId: many(placements, {
		relationName: "placements_candidateId_profiles_id"
	}),
	placements_placedBy: many(placements, {
		relationName: "placements_placedBy_profiles_id"
	}),
	emailLogs: many(emailLogs),
	subscriptions: many(subscriptions),
}));

export const tenantsRelations = relations(tenants, ({ many }) => ({
	jobs: many(jobs),
	applications: many(applications),
	interviews: many(interviews),
	messages: many(messages),
	profiles: many(profiles),
	paymentRecords: many(paymentRecords),
	recommendations: many(recommendations),
	skillMatches: many(skillMatches),
	placements: many(placements),
	subscriptions: many(subscriptions),
}));

export const applicationsRelations = relations(applications, ({ one, many }) => ({
	profile: one(profiles, {
		fields: [applications.candidateId],
		references: [profiles.id]
	}),
	job: one(jobs, {
		fields: [applications.jobId],
		references: [jobs.id]
	}),
	tenant: one(tenants, {
		fields: [applications.tenantId],
		references: [tenants.id]
	}),
	interviews: many(interviews),
	placements: many(placements),
}));

export const interviewsRelations = relations(interviews, ({ one }) => ({
	application: one(applications, {
		fields: [interviews.applicationId],
		references: [applications.id]
	}),
	profile_candidateId: one(profiles, {
		fields: [interviews.candidateId],
		references: [profiles.id],
		relationName: "interviews_candidateId_profiles_id"
	}),
	profile_interviewerId: one(profiles, {
		fields: [interviews.interviewerId],
		references: [profiles.id],
		relationName: "interviews_interviewerId_profiles_id"
	}),
	tenant: one(tenants, {
		fields: [interviews.tenantId],
		references: [tenants.id]
	}),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
	profile_receiverId: one(profiles, {
		fields: [messages.receiverId],
		references: [profiles.id],
		relationName: "messages_receiverId_profiles_id"
	}),
	profile_senderId: one(profiles, {
		fields: [messages.senderId],
		references: [profiles.id],
		relationName: "messages_senderId_profiles_id"
	}),
	tenant: one(tenants, {
		fields: [messages.tenantId],
		references: [tenants.id]
	}),
}));

export const usersRelations = relations(users, ({ many }) => ({
	profiles: many(profiles),
}));


export const paymentRecordsRelations = relations(paymentRecords, ({ one }) => ({
	profile_payeeId: one(profiles, {
		fields: [paymentRecords.payeeId],
		references: [profiles.id],
		relationName: "paymentRecords_payeeId_profiles_id"
	}),
	profile_payerId: one(profiles, {
		fields: [paymentRecords.payerId],
		references: [profiles.id],
		relationName: "paymentRecords_payerId_profiles_id"
	}),
	tenant: one(tenants, {
		fields: [paymentRecords.tenantId],
		references: [tenants.id]
	}),
}));

export const recommendationsRelations = relations(recommendations, ({ one }) => ({
	profile_candidateId: one(profiles, {
		fields: [recommendations.candidateId],
		references: [profiles.id],
		relationName: "recommendations_candidateId_profiles_id"
	}),
	job: one(jobs, {
		fields: [recommendations.jobId],
		references: [jobs.id]
	}),
	profile_recommendedBy: one(profiles, {
		fields: [recommendations.recommendedBy],
		references: [profiles.id],
		relationName: "recommendations_recommendedBy_profiles_id"
	}),
	profile_respondedBy: one(profiles, {
		fields: [recommendations.respondedBy],
		references: [profiles.id],
		relationName: "recommendations_respondedBy_profiles_id"
	}),
	skillMatch: one(skillMatches, {
		fields: [recommendations.skillMatchId],
		references: [skillMatches.id]
	}),
	tenant: one(tenants, {
		fields: [recommendations.tenantId],
		references: [tenants.id]
	}),
}));

export const skillMatchesRelations = relations(skillMatches, ({ one, many }) => ({
	recommendations: many(recommendations),
	profile_candidateId: one(profiles, {
		fields: [skillMatches.candidateId],
		references: [profiles.id],
		relationName: "skillMatches_candidateId_profiles_id"
	}),
	job: one(jobs, {
		fields: [skillMatches.jobId],
		references: [jobs.id]
	}),
	profile_recommendedBy: one(profiles, {
		fields: [skillMatches.recommendedBy],
		references: [profiles.id],
		relationName: "skillMatches_recommendedBy_profiles_id"
	}),
	tenant: one(tenants, {
		fields: [skillMatches.recommendedToTenant],
		references: [tenants.id]
	}),
	placements: many(placements),
}));

export const placementsRelations = relations(placements, ({ one }) => ({
	application: one(applications, {
		fields: [placements.applicationId],
		references: [applications.id]
	}),
	profile_candidateId: one(profiles, {
		fields: [placements.candidateId],
		references: [profiles.id],
		relationName: "placements_candidateId_profiles_id"
	}),
	job: one(jobs, {
		fields: [placements.jobId],
		references: [jobs.id]
	}),
	profile_placedBy: one(profiles, {
		fields: [placements.placedBy],
		references: [profiles.id],
		relationName: "placements_placedBy_profiles_id"
	}),
	skillMatch: one(skillMatches, {
		fields: [placements.skillMatchId],
		references: [skillMatches.id]
	}),
	tenant: one(tenants, {
		fields: [placements.tenantId],
		references: [tenants.id]
	}),
}));

export const emailLogsRelations = relations(emailLogs, ({ one }) => ({
	profile: one(profiles, {
		fields: [emailLogs.recipientId],
		references: [profiles.id]
	}),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
	tenant: one(tenants, {
		fields: [subscriptions.tenantId],
		references: [tenants.id]
	}),
	profile: one(profiles, {
		fields: [subscriptions.userId],
		references: [profiles.id]
	}),
}));