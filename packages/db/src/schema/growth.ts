import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { contacts } from "./contacts.js";
import { teams } from "./teams.js";
import { templates } from "./templates.js";
import { topics } from "./topics.js";

/** A signup form: collects subscribers on a hosted page or an embedded form. */
export const signupForms = pgTable(
  "signup_forms",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    // New subscribers opt in to this topic; emails about it carry its unsubscribe link.
    topicId: uuid("topic_id").references(() => topics.id, { onDelete: "set null" }),
    // Sender of the confirmation email, "Name <user@domain>" on a verified domain.
    from: text("from").notNull(),
    doubleOptIn: boolean("double_opt_in").notNull().default(true),
    collectName: boolean("collect_name").notNull().default(false),
    // Language of the hosted page and the confirmation email: en, fr, it, pt.
    language: text("language").notNull().default("en"),
    heading: text("heading"),
    description: text("description"),
    buttonLabel: text("button_label"),
    successMessage: text("success_message"),
    // Where a subscriber lands after signing up, instead of the hosted page.
    redirectUrl: text("redirect_url"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("signup_forms_team_idx").on(t.teamId, t.createdAt)],
);

/** A signup waiting for its confirmation click (double opt-in), or a record of one. */
export const signupPending = pgTable(
  "signup_pending",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    formId: uuid("form_id")
      .notNull()
      .references(() => signupForms.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    firstName: text("first_name"),
    // SHA-256 of the token in the confirmation link; the token itself is never stored.
    tokenHash: text("token_hash").notNull(),
    // When the confirmation email last went out, to pace repeats.
    sentAt: timestamp("sent_at", { withTimezone: true }),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("signup_pending_form_email_idx").on(t.formId, sql`lower(${t.email})`),
    uniqueIndex("signup_pending_token_idx").on(t.tokenHash),
  ],
);

/** A series of emails a contact gets after signing up. */
export const automations = pgTable(
  "automations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    // draft | active | paused
    status: text("status").$type<"draft" | "active" | "paused">().notNull().default("draft"),
    // Who enters: signups through this form, or through any form when null.
    formId: uuid("form_id").references(() => signupForms.id, { onDelete: "set null" }),
    // Its emails go out under this topic, with its unsubscribe link.
    topicId: uuid("topic_id").references(() => topics.id, { onDelete: "set null" }),
    from: text("from").notNull(),
    // The steps as a tree (see FlowNode in core). null on automations saved
    // before the canvas builder: their automation_steps rows are read instead.
    flow: jsonb("flow").$type<unknown[]>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("automations_team_idx").on(t.teamId, t.createdAt)],
);

export const automationSteps = pgTable(
  "automation_steps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    automationId: uuid("automation_id")
      .notNull()
      .references(() => automations.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    // email | wait
    kind: text("kind").$type<"email" | "wait">().notNull(),
    templateId: uuid("template_id").references(() => templates.id, { onDelete: "set null" }),
    // Overrides the template's subject.
    subject: text("subject"),
    waitMinutes: integer("wait_minutes"),
  },
  (t) => [uniqueIndex("automation_steps_position_idx").on(t.automationId, t.position)],
);

/** One contact's way through an automation. */
export const automationRuns = pgTable(
  "automation_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    automationId: uuid("automation_id")
      .notNull()
      .references(() => automations.id, { onDelete: "cascade" }),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    contactId: uuid("contact_id")
      .notNull()
      .references(() => contacts.id, { onDelete: "cascade" }),
    // Index of the next step to run.
    position: integer("position").notNull().default(0),
    // Id of the next flow node to run; null: the first one.
    nodeId: text("node_id"),
    // The last email this run sent, for "opened it?" conditions.
    lastEmailId: uuid("last_email_id"),
    nextRunAt: timestamp("next_run_at", { withTimezone: true }).notNull().defaultNow(),
    // active | done | stopped
    status: text("status").$type<"active" | "done" | "stopped">().notNull().default("active"),
    emailsSent: integer("emails_sent").notNull().default(0),
    lastError: text("last_error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("automation_runs_contact_idx").on(t.automationId, t.contactId),
    index("automation_runs_due_idx").on(t.status, t.nextRunAt),
  ],
);

/** A team's public newsletter website: its published issues and a signup form. */
export const newsletterSites = pgTable(
  "newsletter_sites",
  {
    teamId: uuid("team_id")
      .primaryKey()
      .references(() => teams.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    enabled: boolean("enabled").notNull().default(false),
    formId: uuid("form_id").references(() => signupForms.id, { onDelete: "set null" }),
    // List cleanup: contacts who ignored this many days of mail get one
    // "still want this?" email, then stop getting issues. null: off.
    cleanupAfterDays: integer("cleanup_after_days"),
    // Analytics ids for the public website: { ga?, plausible?, datafast? }.
    analytics: jsonb("analytics").$type<Record<string, string>>().notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("newsletter_sites_slug_idx").on(sql`lower(${t.slug})`)],
);

/** An image uploaded for use in emails, served from the instance itself. */
export const mediaFiles = pgTable(
  "media_files",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    teamId: uuid("team_id")
      .notNull()
      .references(() => teams.id, { onDelete: "cascade" }),
    filename: text("filename").notNull(),
    contentType: text("content_type").notNull(),
    size: integer("size").notNull(),
    // Base64 of the file's bytes: at most 2 MB a file, so a text column holds it.
    data: text("data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("media_files_team_idx").on(t.teamId, t.createdAt)],
);
