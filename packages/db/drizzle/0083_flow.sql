ALTER TABLE "automation_runs" ADD COLUMN "node_id" text;--> statement-breakpoint
ALTER TABLE "automation_runs" ADD COLUMN "last_email_id" uuid;--> statement-breakpoint
ALTER TABLE "automations" ADD COLUMN "flow" jsonb;--> statement-breakpoint
ALTER TABLE "newsletter_sites" ADD COLUMN "analytics" jsonb DEFAULT '{}'::jsonb NOT NULL;