import {
  FLOW_MAX_NODES,
  type FlowNode,
  FORM_LANGUAGES,
  fillTemplate,
  flowNodes,
  flowProblem,
  loadFlow,
  slugify,
  verifySenderDomain,
} from "@millionsend/core";
import type { Db } from "@millionsend/db";
import { schema } from "@millionsend/db";
import { TRPCError } from "@trpc/server";
import { and, asc, desc, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { z } from "zod";
import { appBaseUrl } from "@/lib/api-base-url";
import en from "../../../messages/en/grow.json";
import fr from "../../../messages/fr/grow.json";
import { activeLocale } from "../locale";
import { adminProcedure, router, teamProcedure } from "../trpc";

type Ctx = { db: Db; teamId: string };

/** A refusal in the caller's language; the Grow pages have no Portuguese yet. */
async function say(
  key: keyof typeof en.errors,
  values: Record<string, string> = {},
): Promise<string> {
  return fillTemplate(((await activeLocale()) === "fr" ? fr : en).errors[key], values);
}

/** Uploaded images: the types a mail client shows, and a size that keeps a row small. */
export const MEDIA_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"] as const;
export const MEDIA_MAX_BYTES = 2 * 1024 * 1024;
const MEDIA_MAX_FILES = 200;

async function assertSender(ctx: Ctx, from: string): Promise<void> {
  const sender = await verifySenderDomain(ctx.db, ctx.teamId, from);
  if (!sender.ok) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: await say(sender.reason === "invalid_sender" ? "invalidSender" : "unverifiedSender"),
    });
  }
}

async function assertOwned(
  ctx: Ctx,
  table:
    | typeof schema.topics
    | typeof schema.signupForms
    | typeof schema.templates
    | typeof schema.automations,
  id: string,
): Promise<void> {
  const [row] = await ctx.db
    .select({ id: table.id })
    .from(table)
    .where(and(eq(table.id, id), eq(table.teamId, ctx.teamId)))
    .limit(1);
  if (!row) throw new TRPCError({ code: "NOT_FOUND" });
}

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || null);

const redirectUrl = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((v) => v || null)
  .refine((v) => v === null || /^https?:\/\/[^\s]+$/i.test(v), {
    message: "The redirect must be an http(s) URL.",
  });

const formInput = z.object({
  name: z.string().trim().min(1).max(120),
  from: z.string().trim().min(3).max(320),
  topicId: z.uuid().nullish(),
  doubleOptIn: z.boolean().default(true),
  collectName: z.boolean().default(false),
  language: z.enum(FORM_LANGUAGES).default("en"),
  heading: optionalText(200),
  description: optionalText(600),
  buttonLabel: optionalText(60),
  successMessage: optionalText(300),
  redirectUrl,
});

const formsRouter = router({
  list: teamProcedure.query(async ({ ctx }) => {
    const f = schema.signupForms;
    const p = schema.signupPending;
    const rows = await ctx.db
      .select({
        id: f.id,
        name: f.name,
        from: f.from,
        topicId: f.topicId,
        topicName: schema.topics.name,
        doubleOptIn: f.doubleOptIn,
        collectName: f.collectName,
        language: f.language,
        heading: f.heading,
        description: f.description,
        buttonLabel: f.buttonLabel,
        successMessage: f.successMessage,
        redirectUrl: f.redirectUrl,
        createdAt: f.createdAt,
        signups: sql<number>`(select count(*)::int from ${p} where ${p.formId} = ${f.id})`,
        confirmed: sql<number>`(select count(*)::int from ${p} where ${p.formId} = ${f.id} and ${p.confirmedAt} is not null)`,
      })
      .from(f)
      .leftJoin(schema.topics, eq(schema.topics.id, f.topicId))
      .where(eq(f.teamId, ctx.teamId))
      .orderBy(desc(f.createdAt));
    return { baseUrl: appBaseUrl().replace(/\/$/, ""), forms: rows };
  }),

  /** A form with no topic chosen gets its own, named after it: signups need one to be mailed. */
  create: adminProcedure.input(formInput).mutation(async ({ ctx, input }) => {
    await assertSender(ctx, input.from);
    let topicId = input.topicId ?? null;
    if (topicId) await assertOwned(ctx, schema.topics, topicId);
    else {
      const [topic] = await ctx.db
        .insert(schema.topics)
        .values({
          teamId: ctx.teamId,
          name: input.name,
          defaultSubscribed: false,
          visibility: "public",
        })
        .returning({ id: schema.topics.id });
      topicId = topic?.id ?? null;
    }
    const [row] = await ctx.db
      .insert(schema.signupForms)
      .values({ ...input, topicId, teamId: ctx.teamId })
      .returning({ id: schema.signupForms.id });
    if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return row;
  }),

  update: adminProcedure
    .input(formInput.extend({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...values } = input;
      await assertOwned(ctx, schema.signupForms, id);
      await assertSender(ctx, values.from);
      if (values.topicId) await assertOwned(ctx, schema.topics, values.topicId);
      const f = schema.signupForms;
      await ctx.db
        .update(f)
        .set({ ...values, topicId: values.topicId ?? null, updatedAt: new Date() })
        .where(and(eq(f.id, id), eq(f.teamId, ctx.teamId)));
      return { id };
    }),

  delete: adminProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => {
    const f = schema.signupForms;
    await ctx.db.delete(f).where(and(eq(f.id, input.id), eq(f.teamId, ctx.teamId)));
    return { id: input.id };
  }),
});

const flowId = z.string().regex(/^[A-Za-z0-9_-]{1,40}$/);
const flowTest = z.discriminatedUnion("type", [
  z.object({ type: z.literal("opened_last_email") }),
  z.object({ type: z.literal("clicked_last_email") }),
  z.object({ type: z.literal("subscribed_to_topic"), topicId: z.uuid() }),
  z.object({
    type: z.literal("property_is"),
    key: z.string().trim().min(1).max(64),
    value: z.string().trim().max(500),
  }),
]);
const flowAction = z.discriminatedUnion("type", [
  z.object({ type: z.literal("subscribe_topic"), topicId: z.uuid() }),
  z.object({ type: z.literal("unsubscribe_topic"), topicId: z.uuid() }),
  z.object({
    type: z.literal("set_property"),
    key: z.string().trim().min(1).max(64),
    value: z.string().trim().max(500),
  }),
]);
const flowNode: z.ZodType<FlowNode> = z.lazy(() =>
  z.discriminatedUnion("kind", [
    z.object({
      id: flowId,
      kind: z.literal("email"),
      templateId: z.uuid(),
      subject: z.string().trim().max(300).nullish(),
    }),
    // Up to a year between two steps.
    z.object({
      id: flowId,
      kind: z.literal("wait"),
      minutes: z
        .number()
        .int()
        .min(1)
        .max(60 * 24 * 365),
    }),
    z.object({ id: flowId, kind: z.literal("action"), action: flowAction }),
    z.object({
      id: flowId,
      kind: z.literal("condition"),
      test: flowTest,
      yes: z.array(flowNode).max(FLOW_MAX_NODES),
      no: z.array(flowNode).max(FLOW_MAX_NODES),
    }),
  ]),
) as z.ZodType<FlowNode>;

const automationInput = z.object({
  name: z.string().trim().min(1).max(120),
  from: z.string().trim().min(3).max(320),
  topicId: z.uuid(),
  /** null: every form of the team starts it. */
  formId: z.uuid().nullable(),
  flow: z.array(flowNode).min(1).max(FLOW_MAX_NODES),
});

async function checkAutomation(ctx: Ctx, input: z.infer<typeof automationInput>): Promise<void> {
  const problem = flowProblem(input.flow);
  if (problem) throw new TRPCError({ code: "BAD_REQUEST", message: problem });
  await assertSender(ctx, input.from);
  await assertOwned(ctx, schema.topics, input.topicId);
  if (input.formId) await assertOwned(ctx, schema.signupForms, input.formId);
  const nodes = flowNodes(input.flow);
  const templateIds = [
    ...new Set(nodes.flatMap((n) => (n.kind === "email" ? [n.templateId] : []))),
  ];
  const t = schema.templates;
  const found = await ctx.db
    .select({ id: t.id })
    .from(t)
    .where(and(eq(t.teamId, ctx.teamId), inArray(t.id, templateIds)));
  if (found.length !== templateIds.length) throw new TRPCError({ code: "NOT_FOUND" });
  const topicIds = [
    ...new Set(
      nodes.flatMap((n) => {
        if (n.kind === "condition" && n.test.type === "subscribed_to_topic")
          return [n.test.topicId];
        if (n.kind === "action" && n.action.type !== "set_property") return [n.action.topicId];
        return [];
      }),
    ),
  ];
  if (topicIds.length > 0) {
    const topics = await ctx.db
      .select({ id: schema.topics.id })
      .from(schema.topics)
      .where(and(eq(schema.topics.teamId, ctx.teamId), inArray(schema.topics.id, topicIds)));
    if (topics.length !== topicIds.length) throw new TRPCError({ code: "NOT_FOUND" });
  }
}

const automationsRouter = router({
  list: teamProcedure.query(async ({ ctx }) => {
    const a = schema.automations;
    const r = schema.automationRuns;
    const rows = await ctx.db
      .select({
        id: a.id,
        name: a.name,
        status: a.status,
        from: a.from,
        topicId: a.topicId,
        formId: a.formId,
        flow: a.flow,
        formName: schema.signupForms.name,
        createdAt: a.createdAt,
        active: sql<number>`(select count(*)::int from ${r} where ${r.automationId} = ${a.id} and ${r.status} = 'active')`,
        done: sql<number>`(select count(*)::int from ${r} where ${r.automationId} = ${a.id} and ${r.status} = 'done')`,
        stopped: sql<number>`(select count(*)::int from ${r} where ${r.automationId} = ${a.id} and ${r.status} = 'stopped')`,
        emailsSent: sql<number>`(select coalesce(sum(${r.emailsSent}), 0)::int from ${r} where ${r.automationId} = ${a.id})`,
      })
      .from(a)
      .leftJoin(schema.signupForms, eq(schema.signupForms.id, a.formId))
      .where(eq(a.teamId, ctx.teamId))
      .orderBy(desc(a.createdAt));
    return Promise.all(
      rows.map(async (row) => {
        const flow = await loadFlow(ctx.db, row);
        return { ...row, flow, steps: flowNodes(flow).length };
      }),
    );
  }),

  /** Templates to pick an email step from: the newest 100. */
  templates: teamProcedure.query(async ({ ctx }) => {
    const t = schema.templates;
    return ctx.db
      .select({ id: t.id, name: t.name, subject: t.subject })
      .from(t)
      .where(eq(t.teamId, ctx.teamId))
      .orderBy(desc(t.updatedAt))
      .limit(100);
  }),

  create: adminProcedure.input(automationInput).mutation(async ({ ctx, input }) => {
    await checkAutomation(ctx, input);
    const [row] = await ctx.db
      .insert(schema.automations)
      .values({ ...input, teamId: ctx.teamId })
      .returning({ id: schema.automations.id });
    if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
    return row;
  }),

  /**
   * The flow is replaced whole. A run in flight continues from its step when
   * that step is still there, and stops when it was removed: the builder
   * says so.
   */
  update: adminProcedure
    .input(automationInput.extend({ id: z.uuid() }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...values } = input;
      await assertOwned(ctx, schema.automations, id);
      await checkAutomation(ctx, values);
      const a = schema.automations;
      await ctx.db
        .update(a)
        .set({ ...values, updatedAt: new Date() })
        .where(and(eq(a.id, id), eq(a.teamId, ctx.teamId)));
      return { id };
    }),

  setStatus: adminProcedure
    .input(z.object({ id: z.uuid(), status: z.enum(["active", "paused"]) }))
    .mutation(async ({ ctx, input }) => {
      const a = schema.automations;
      const [row] = await ctx.db
        .update(a)
        .set({ status: input.status, updatedAt: new Date() })
        .where(and(eq(a.id, input.id), eq(a.teamId, ctx.teamId)))
        .returning({ id: a.id });
      if (!row) throw new TRPCError({ code: "NOT_FOUND" });
      // Runs held while it was paused go on at once.
      if (input.status === "active") {
        const r = schema.automationRuns;
        await ctx.db
          .update(r)
          .set({ nextRunAt: new Date() })
          .where(and(eq(r.automationId, input.id), eq(r.status, "active"), isNotNull(r.lastError)));
      }
      return row;
    }),

  delete: adminProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => {
    const a = schema.automations;
    await ctx.db.delete(a).where(and(eq(a.id, input.id), eq(a.teamId, ctx.teamId)));
    return { id: input.id };
  }),
});

const RESERVED_SLUGS = new Set(["rss", "sitemap", "new", "admin", "api", "www"]);

const siteRouter = router({
  get: teamProcedure.query(async ({ ctx }) => {
    const s = schema.newsletterSites;
    const b = schema.broadcasts;
    const [site] = await ctx.db.select().from(s).where(eq(s.teamId, ctx.teamId)).limit(1);
    const issues = await ctx.db
      .select({
        id: b.id,
        subject: b.subject,
        sentAt: b.sentAt,
        publishedAt: b.publishedAt,
      })
      .from(b)
      .where(and(eq(b.teamId, ctx.teamId), eq(b.status, "sent")))
      .orderBy(desc(b.sentAt))
      .limit(100);
    const [team] = await ctx.db
      .select({ name: schema.teams.name, slug: schema.teams.slug })
      .from(schema.teams)
      .where(eq(schema.teams.id, ctx.teamId));
    return {
      baseUrl: appBaseUrl().replace(/\/$/, ""),
      site: site ?? null,
      issues,
      suggested: { slug: team?.slug ?? "", title: team?.name ?? "" },
    };
  }),

  save: adminProcedure
    .input(
      z.object({
        slug: z.string().trim().min(2).max(60),
        title: z.string().trim().min(1).max(120),
        description: optionalText(400),
        enabled: z.boolean(),
        formId: z.uuid().nullable(),
        cleanupAfterDays: z.number().int().min(30).max(730).nullable(),
        analytics: z
          .object({
            // Google Analytics 4 measurement id.
            ga: z
              .string()
              .trim()
              .regex(/^G-[A-Z0-9]{4,20}$/)
              .optional(),
            // Plausible: the site's domain as registered there.
            plausible: z
              .string()
              .trim()
              .regex(/^[a-z0-9.-]{3,100}$/i)
              .optional(),
            // DataFast website id.
            datafast: z
              .string()
              .trim()
              .regex(/^[A-Za-z0-9_-]{4,64}$/)
              .optional(),
          })
          .default({}),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const slug = slugify(input.slug);
      if (slug.length < 2 || RESERVED_SLUGS.has(slug)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: await say("address") });
      }
      if (input.formId) await assertOwned(ctx, schema.signupForms, input.formId);
      if (input.cleanupAfterDays !== null && !input.formId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: await say("cleanupForm"),
        });
      }
      const s = schema.newsletterSites;
      const [taken] = await ctx.db
        .select({ teamId: s.teamId })
        .from(s)
        .where(sql`lower(${s.slug}) = ${slug}`)
        .limit(1);
      if (taken && taken.teamId !== ctx.teamId) {
        throw new TRPCError({ code: "CONFLICT", message: await say("addressTaken") });
      }
      const analytics = Object.fromEntries(
        Object.entries(input.analytics).filter((entry): entry is [string, string] => !!entry[1]),
      );
      const values = { ...input, analytics, slug, updatedAt: new Date() };
      await ctx.db
        .insert(s)
        .values({ ...values, teamId: ctx.teamId })
        .onConflictDoUpdate({ target: s.teamId, set: values });
      return { slug };
    }),

  /** Puts a sent broadcast on the public website, or takes it off. */
  publish: adminProcedure
    .input(z.object({ broadcastId: z.uuid(), published: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      const b = schema.broadcasts;
      const [row] = await ctx.db
        .update(b)
        .set({ publishedAt: input.published ? new Date() : null })
        .where(and(eq(b.id, input.broadcastId), eq(b.teamId, ctx.teamId), eq(b.status, "sent")))
        .returning({ id: b.id });
      if (!row) throw new TRPCError({ code: "NOT_FOUND" });
      return row;
    }),
});

const mediaRouter = router({
  list: teamProcedure.query(async ({ ctx }) => {
    const m = schema.mediaFiles;
    const files = await ctx.db
      .select({
        id: m.id,
        filename: m.filename,
        contentType: m.contentType,
        size: m.size,
        createdAt: m.createdAt,
      })
      .from(m)
      .where(eq(m.teamId, ctx.teamId))
      .orderBy(desc(m.createdAt))
      .limit(MEDIA_MAX_FILES);
    return { baseUrl: appBaseUrl().replace(/\/$/, ""), files };
  }),

  upload: teamProcedure
    .input(
      z.object({
        filename: z.string().trim().min(1).max(200),
        contentType: z.enum(MEDIA_TYPES),
        // base64 of at most MEDIA_MAX_BYTES.
        data: z
          .string()
          .min(4)
          .max(Math.ceil(MEDIA_MAX_BYTES / 3) * 4 + 4)
          .regex(/^[A-Za-z0-9+/]+={0,2}$/),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const bytes = Buffer.from(input.data, "base64");
      if (bytes.length === 0 || bytes.length > MEDIA_MAX_BYTES) {
        throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: await say("imageTooBig") });
      }
      if (!looksLike(bytes, input.contentType)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: await say("imageInvalid") });
      }
      const m = schema.mediaFiles;
      const [count] = await ctx.db
        .select({ n: sql<number>`count(*)::int` })
        .from(m)
        .where(eq(m.teamId, ctx.teamId));
      if ((count?.n ?? 0) >= MEDIA_MAX_FILES) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: await say("imageLimit", { max: String(MEDIA_MAX_FILES) }),
        });
      }
      const [row] = await ctx.db
        .insert(m)
        .values({
          teamId: ctx.teamId,
          filename: input.filename,
          contentType: input.contentType,
          size: bytes.length,
          data: bytes.toString("base64"),
        })
        .returning({ id: m.id });
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      return row;
    }),

  delete: teamProcedure.input(z.object({ id: z.uuid() })).mutation(async ({ ctx, input }) => {
    const m = schema.mediaFiles;
    await ctx.db.delete(m).where(and(eq(m.id, input.id), eq(m.teamId, ctx.teamId)));
    return { id: input.id };
  }),
});

/** The file's first bytes must be the image type it claims: the public route serves it under that type. */
function looksLike(bytes: Buffer, type: (typeof MEDIA_TYPES)[number]): boolean {
  const starts = (...sig: number[]) => sig.every((byte, i) => bytes[i] === byte);
  if (type === "image/png") return starts(0x89, 0x50, 0x4e, 0x47);
  if (type === "image/jpeg") return starts(0xff, 0xd8, 0xff);
  if (type === "image/gif") return starts(0x47, 0x49, 0x46, 0x38);
  return starts(0x52, 0x49, 0x46, 0x46) && bytes.subarray(8, 12).toString("latin1") === "WEBP";
}

export const growthRouter = router({
  forms: formsRouter,
  automations: automationsRouter,
  site: siteRouter,
  media: mediaRouter,
});
