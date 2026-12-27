import { randomBytes } from "node:crypto";
import type { Db } from "@millionsend/db";
import { schema } from "@millionsend/db";
import { createTeam, createTestDb } from "@millionsend/test-utils";
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type FlowNode, flowProblem } from "../src/automation-flow.js";
import { decryptEmailBody } from "../src/crypto/envelope.js";
import { EnvKeyring } from "../src/crypto/keyring.js";
import {
  confirmSignup,
  findPendingSignup,
  type GrowthDeps,
  runDueAutomations,
  submitSignup,
  withUnsubscribeFooter,
} from "../src/growth.js";

let db: Db;
let close: () => Promise<void>;
let deps: GrowthDeps;
let teamId: string;
let topicId: string;
let formId: string;
const queued: string[] = [];

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  const keyring = new EnvKeyring(new Map([[1, randomBytes(32)]]), 1);
  deps = {
    db,
    keyring,
    isCloud: false,
    enqueueEmailSend: async (id) => void queued.push(id),
    appBaseUrl: "https://app.example.com/",
  };
  teamId = await createTeam(db, "growth");
  await db
    .insert(schema.domains)
    .values({ teamId, name: "news.example.com", region: "us-east-1", status: "verified" });
  const [topic] = await db
    .insert(schema.topics)
    .values({ teamId, name: "Newsletter", defaultSubscribed: false })
    .returning({ id: schema.topics.id });
  topicId = topic?.id ?? "";
  const [form] = await db
    .insert(schema.signupForms)
    .values({
      teamId,
      name: "The Weekly",
      topicId,
      from: "Weekly <hello@news.example.com>",
      language: "fr",
    })
    .returning({ id: schema.signupForms.id });
  formId = form?.id ?? "";
});
afterAll(() => close());

async function lastEmail() {
  const rows = await db.select().from(schema.emails).where(eq(schema.emails.teamId, teamId));
  const row = rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
  if (!row) throw new Error("no email");
  const body = await decryptEmailBody(
    {
      ciphertext: row.bodyCiphertext as Buffer,
      iv: row.bodyIv as Buffer,
      wrappedDek: row.bodyWrappedDek as Buffer,
      keyVersion: row.bodyKeyVersion as number,
    },
    deps.keyring,
    { teamId, rowId: row.id },
  );
  return { row, html: body.html ?? "", count: rows.length };
}

const tokenIn = (html: string) => /\/f\/confirm\/([A-Za-z0-9_-]+)/.exec(html)?.[1] ?? "";

describe("signup forms", () => {
  it("rejects bad addresses and unknown forms", async () => {
    expect(await submitSignup(deps, formId, { email: "nope" })).toEqual({
      status: "invalid_email",
    });
    expect(await submitSignup(deps, formId, { email: "a@localhost" })).toEqual({
      status: "invalid_email",
    });
    expect(
      await submitSignup(deps, "00000000-0000-4000-8000-000000000000", { email: "a@b.co" }),
    ).toEqual({ status: "not_found" });
  });

  it("sends a confirmation email and creates no contact before the click", async () => {
    const t0 = new Date("2026-12-27T10:00:00Z");
    expect(
      await submitSignup(deps, formId, { email: "Ada@Gmail.com", firstName: " Ada " }, t0),
    ).toEqual({
      status: "pending",
    });
    const { row, html } = await lastEmail();
    expect(row.to).toEqual(["ada@gmail.com"]);
    expect(row.subject).toBe("Confirmez votre abonnement à The Weekly");
    expect(row.topicId).toBeNull();
    expect(html).toContain("https://app.example.com/f/confirm/");
    expect(
      await db.select().from(schema.contacts).where(eq(schema.contacts.teamId, teamId)),
    ).toHaveLength(0);
    expect(queued).toContain(row.id);
  });

  it("paces repeats, then sends a fresh link that replaces the old one", async () => {
    const before = await lastEmail();
    const soon = new Date("2026-12-27T10:01:00Z");
    expect(await submitSignup(deps, formId, { email: "ada@gmail.com" }, soon)).toEqual({
      status: "pending",
    });
    expect((await lastEmail()).count).toBe(before.count);
    const later = new Date("2026-12-27T10:05:00Z");
    expect(
      await submitSignup(deps, formId, { email: "ada@gmail.com", firstName: "Ada" }, later),
    ).toEqual({
      status: "pending",
    });
    const after = await lastEmail();
    expect(after.count).toBe(before.count + 1);
    expect(await findPendingSignup(db, tokenIn(before.html), later)).toBeNull();
    expect(await findPendingSignup(db, tokenIn(after.html), later)).toMatchObject({
      confirmed: false,
    });
  });

  it("refuses an expired or made-up link", async () => {
    const { html } = await lastEmail();
    expect(await confirmSignup(db, tokenIn(html), new Date("2027-01-10T00:00:00Z"))).toBeNull();
    expect(await confirmSignup(db, "x".repeat(32))).toBeNull();
    expect(await confirmSignup(db, "../etc")).toBeNull();
  });

  it("the click creates a subscribed contact on the topic, once", async () => {
    const { html } = await lastEmail();
    const now = new Date("2026-12-27T10:06:00Z");
    expect(await confirmSignup(db, tokenIn(html), now)).toEqual({ formId, redirectUrl: null });
    expect(await confirmSignup(db, tokenIn(html), now)).toEqual({ formId, redirectUrl: null });
    const contacts = await db
      .select()
      .from(schema.contacts)
      .where(eq(schema.contacts.teamId, teamId));
    expect(contacts).toHaveLength(1);
    expect(contacts[0]).toMatchObject({
      email: "ada@gmail.com",
      firstName: "Ada",
      unsubscribed: false,
    });
    const subs = await db.select().from(schema.contactTopicSubscriptions);
    expect(subs).toMatchObject([{ topicId, subscribed: true }]);
  });

  it("signing up again resubscribes someone who had unsubscribed", async () => {
    await db.update(schema.contacts).set({ unsubscribed: true, unsubscribedAt: new Date() });
    await db.update(schema.contactTopicSubscriptions).set({ subscribed: false });
    const now = new Date("2026-12-28T10:00:00Z");
    await submitSignup(deps, formId, { email: "ada@gmail.com" }, now);
    await confirmSignup(db, tokenIn((await lastEmail()).html), now);
    const [contact] = await db
      .select()
      .from(schema.contacts)
      .where(eq(schema.contacts.teamId, teamId));
    expect(contact).toMatchObject({ unsubscribed: false, unsubscribedAt: null });
    expect(await db.select().from(schema.contactTopicSubscriptions)).toMatchObject([
      { subscribed: true },
    ]);
  });

  it("without confirmed opt-in the contact exists at once and no email goes out", async () => {
    const [form] = await db
      .insert(schema.signupForms)
      .values({
        teamId,
        name: "Quick",
        topicId,
        from: "Weekly <hello@news.example.com>",
        doubleOptIn: false,
      })
      .returning({ id: schema.signupForms.id });
    const before = (await lastEmail()).count;
    expect(await submitSignup(deps, form?.id ?? "", { email: "bob@gmail.com" })).toEqual({
      status: "confirmed",
    });
    expect((await lastEmail()).count).toBe(before);
    expect(
      await db.select().from(schema.contacts).where(eq(schema.contacts.teamId, teamId)),
    ).toHaveLength(2);
  });

  it("an unverified sender makes the form unavailable", async () => {
    const [form] = await db
      .insert(schema.signupForms)
      .values({ teamId, name: "Broken", from: "x@unverified.example.org" })
      .returning({ id: schema.signupForms.id });
    expect(await submitSignup(deps, form?.id ?? "", { email: "c@gmail.com" })).toEqual({
      status: "unavailable",
      reason: "unverified_domain",
    });
  });
});

describe("automations", () => {
  let automationId: string;
  it("a signup enters a live automation and walks its steps", async () => {
    const [template] = await db
      .insert(schema.templates)
      .values({
        teamId,
        name: "Welcome",
        subject: "Welcome {{{FIRST_NAME|there}}}",
        html: "<html><body><p>Hi {{{FIRST_NAME|there}}}</p></body></html>",
      })
      .returning({ id: schema.templates.id });
    const [second] = await db
      .insert(schema.templates)
      .values({
        teamId,
        name: "Day 2",
        subject: "Day two",
        html: '<p>More <a href="{{{UNSUBSCRIBE_URL}}}">out</a></p>',
      })
      .returning({ id: schema.templates.id });
    const [automation] = await db
      .insert(schema.automations)
      .values({
        teamId,
        name: "Welcome series",
        status: "active",
        formId,
        topicId,
        from: "Weekly <hello@news.example.com>",
      })
      .returning({ id: schema.automations.id });
    automationId = automation?.id ?? "";
    await db.insert(schema.automationSteps).values([
      { automationId, position: 0, kind: "email", templateId: template?.id },
      { automationId, position: 1, kind: "wait", waitMinutes: 60 * 24 },
      {
        automationId,
        position: 2,
        kind: "email",
        templateId: second?.id,
        subject: "Custom subject",
      },
    ]);

    const t0 = new Date("2026-12-29T09:00:00Z");
    await submitSignup(deps, formId, { email: "cleo@gmail.com", firstName: "Cleo" }, t0);
    await confirmSignup(db, tokenIn((await lastEmail()).html), t0);
    expect(await db.select().from(schema.automationRuns)).toHaveLength(1);

    expect(await runDueAutomations(deps, { now: t0 })).toMatchObject({ processed: 1, sent: 1 });
    const first = await lastEmail();
    expect(first.row).toMatchObject({ to: ["cleo@gmail.com"], subject: "Welcome Cleo", topicId });
    expect(first.html).toContain("Hi Cleo");
    expect(first.html).toContain("{{{UNSUBSCRIBE_URL}}}");

    expect(await runDueAutomations(deps, { now: t0 })).toMatchObject({ processed: 1, sent: 0 });
    expect(await runDueAutomations(deps, { now: new Date("2026-12-29T20:00:00Z") })).toMatchObject({
      processed: 0,
    });
    expect(await runDueAutomations(deps, { now: new Date("2026-12-30T09:00:01Z") })).toMatchObject({
      sent: 1,
    });
    expect((await lastEmail()).row.subject).toBe("Custom subject");
    const [run] = await db.select().from(schema.automationRuns);
    expect(run).toMatchObject({ status: "done", emailsSent: 2 });
    expect(await runDueAutomations(deps, { now: new Date("2027-01-30T09:00:00Z") })).toMatchObject({
      processed: 0,
    });
  });

  it("stops for a contact who unsubscribed, and never starts twice", async () => {
    await db.delete(schema.automationRuns);
    const [contact] = await db
      .select()
      .from(schema.contacts)
      .where(eq(schema.contacts.email, "bob@gmail.com"));
    await db
      .insert(schema.automationRuns)
      .values({ automationId, teamId, contactId: contact?.id ?? "" });
    await db
      .update(schema.contacts)
      .set({ unsubscribed: true })
      .where(eq(schema.contacts.email, "bob@gmail.com"));
    const before = (await lastEmail()).count;
    expect(await runDueAutomations(deps)).toMatchObject({ stopped: 1, sent: 0 });
    expect((await lastEmail()).count).toBe(before);
  });

  it("a paused automation holds its runs", async () => {
    await db.delete(schema.automationRuns);
    await db.update(schema.automations).set({ status: "paused" });
    const [contact] = await db
      .select()
      .from(schema.contacts)
      .where(eq(schema.contacts.email, "cleo@gmail.com"));
    await db
      .insert(schema.automationRuns)
      .values({ automationId, teamId, contactId: contact?.id ?? "" });
    expect(await runDueAutomations(deps)).toMatchObject({ processed: 1, sent: 0, stopped: 0 });
    expect((await db.select().from(schema.automationRuns))[0]).toMatchObject({
      status: "active",
      position: 0,
    });
  });

  it("follows a flow: condition branches, actions and waits", async () => {
    await db.delete(schema.automationRuns);
    const [tplA] = await db
      .insert(schema.templates)
      .values({ teamId, name: "A", subject: "First", html: "<p>first</p>" })
      .returning({ id: schema.templates.id });
    const [tplB] = await db
      .insert(schema.templates)
      .values({ teamId, name: "B", subject: "Nudge", html: "<p>nudge</p>" })
      .returning({ id: schema.templates.id });
    const [extra] = await db
      .insert(schema.topics)
      .values({ teamId, name: "Tips", defaultSubscribed: false })
      .returning({ id: schema.topics.id });
    const flow: FlowNode[] = [
      { id: "e1", kind: "email", templateId: tplA?.id ?? "" },
      { id: "w1", kind: "wait", minutes: 60 },
      {
        id: "c1",
        kind: "condition",
        test: { type: "opened_last_email" },
        yes: [
          {
            id: "a1",
            kind: "action",
            action: { type: "set_property", key: "engaged", value: "yes" },
          },
          {
            id: "a2",
            kind: "action",
            action: { type: "subscribe_topic", topicId: extra?.id ?? "" },
          },
        ],
        no: [{ id: "e2", kind: "email", templateId: tplB?.id ?? "" }],
      },
    ];
    expect(flowProblem(flow)).toBeNull();
    const [automation] = await db
      .insert(schema.automations)
      .values({
        teamId,
        name: "Flow",
        status: "active",
        topicId,
        from: "Weekly <hello@news.example.com>",
        flow,
      })
      .returning({ id: schema.automations.id });
    const contacts = await db
      .select()
      .from(schema.contacts)
      .where(eq(schema.contacts.teamId, teamId));
    await db.update(schema.contacts).set({ unsubscribed: false });
    const [opener, sleeper] = contacts;
    await db.insert(schema.automationRuns).values([
      { automationId: automation?.id ?? "", teamId, contactId: opener?.id ?? "" },
      { automationId: automation?.id ?? "", teamId, contactId: sleeper?.id ?? "" },
    ]);
    const mine = () =>
      db
        .select()
        .from(schema.automationRuns)
        .where(eq(schema.automationRuns.automationId, automation?.id ?? ""));

    const t0 = new Date("2027-02-01T09:00:00Z");
    expect(await runDueAutomations(deps, { now: t0 })).toMatchObject({ sent: 2 });
    expect(await runDueAutomations(deps, { now: t0 })).toMatchObject({ sent: 0, processed: 2 });
    for (const run of await mine()) expect(run).toMatchObject({ nodeId: "c1", emailsSent: 1 });

    const openerRun = (await mine()).find((run) => run.contactId === opener?.id);
    await db
      .update(schema.emails)
      .set({ latestStatus: "opened" })
      .where(eq(schema.emails.id, openerRun?.lastEmailId ?? ""));

    const before = (await lastEmail()).count;
    const t1 = new Date("2027-02-01T10:00:01Z");
    expect(await runDueAutomations(deps, { now: t1 })).toMatchObject({ sent: 1, finished: 1 });
    expect((await lastEmail()).count).toBe(before + 1);
    expect((await lastEmail()).row).toMatchObject({ to: [sleeper?.email], subject: "Nudge" });
    const [engaged] = await db
      .select()
      .from(schema.contacts)
      .where(eq(schema.contacts.id, opener?.id ?? ""));
    expect(engaged?.properties).toMatchObject({ engaged: "yes" });
    const subs = await db
      .select()
      .from(schema.contactTopicSubscriptions)
      .where(eq(schema.contactTopicSubscriptions.topicId, extra?.id ?? ""));
    expect(subs).toMatchObject([{ contactId: opener?.id, subscribed: true }]);
    for (const run of await mine()) expect(run.status).toBe("done");
  });

  it("stops a run whose step was removed, and refuses flows without an email", async () => {
    await db
      .update(schema.automationRuns)
      .set({ status: "active", nodeId: "gone", nextRunAt: new Date(0) });
    expect(await runDueAutomations(deps)).toMatchObject({ sent: 0 });
    const runs = await db.select().from(schema.automationRuns);
    expect(runs.some((run) => run.lastError === "step_removed")).toBe(true);
    expect(flowProblem([{ id: "w", kind: "wait", minutes: 5 }])).toMatch(/email/);
    expect(flowProblem([])).toMatch(/step/);
  });

  it("adds an unsubscribe footer only when the template has none", () => {
    expect(withUnsubscribeFooter("<body><p>x</p></body>", "Unsubscribe")).toMatch(
      /UNSUBSCRIBE_URL.*<\/body>/,
    );
    const own = '<a href="{{{UNSUBSCRIBE_URL}}}">out</a>';
    expect(withUnsubscribeFooter(own, "Unsubscribe")).toBe(own);
  });
});
