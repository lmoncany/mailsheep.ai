import type { Db } from "@millionsend/db";
import { schema } from "@millionsend/db";
import { createTeam, createTestDb } from "@millionsend/test-utils";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createCaller } from "@/server/routers";

vi.mock("@millionsend/db", async (importOriginal) => {
  const mod = await importOriginal<typeof import("@millionsend/db")>();
  return { ...mod, getDb: () => db };
});

let db: Db;
let close: () => Promise<void>;
let teamA: string;
let teamB: string;
let other: string;

function callerFor(teamId: string) {
  return createCaller({
    db,
    session: { user: { id: "u1", email: "u1@example.com", name: "u1" } },
    teamId,
    role: "owner",
  } as never);
}

async function mail(teamId: string, inboxId: string, from: string, read: boolean) {
  const [thread] = await db
    .insert(schema.inboxThreads)
    .values({ teamId, inboxId, subject: `from ${from}` })
    .returning({ id: schema.inboxThreads.id });
  const [received] = await db
    .insert(schema.receivedEmails)
    .values({
      teamId,
      domainIds: [],
      rawSha256: `${from}-${Math.random()}`,
      messageId: `<${Math.random()}@x>`,
      from,
      receivedFor: ["hello@a.example.com"],
      subject: `from ${from}`,
      envelope: {},
      authentication: {},
      sizeBytes: 10,
      spamVerdict: "pass",
    } as never)
    .returning({ id: schema.receivedEmails.id });
  await db.insert(schema.receivedEmailInboxes).values({
    receivedEmailId: received?.id ?? "",
    inboxId,
    teamId,
    threadId: thread?.id ?? "",
    address: "hello@a.example.com",
    senderTrust: from.startsWith("known") ? "known_thread" : "external",
    verdict: "clean",
    deliveredAt: new Date(),
    readAt: read ? new Date() : null,
  } as never);
}

async function inbox(teamId: string, address: string) {
  const [domain] = await db
    .insert(schema.domains)
    .values({ teamId, name: address.split("@")[1] ?? "", region: "us-east-1", status: "verified" })
    .returning({ id: schema.domains.id });
  const [row] = await db
    .insert(schema.inboxes)
    .values({
      teamId,
      kind: "human",
      domainId: domain?.id,
      emailAddress: address,
      localPart: address.split("@")[0] ?? "",
      name: address,
      safety: {},
    } as never)
    .returning({ id: schema.inboxes.id });
  return row?.id ?? "";
}

beforeAll(async () => {
  ({ db, close } = await createTestDb());
  teamA = await createTeam(db, "team-a");
  teamB = await createTeam(db, "team-b");
  other = await createTeam(db, "not-mine");
  await db.insert(schema.user).values({ id: "u1", name: "u1", email: "u1@example.com" });
  await db.insert(schema.teamMembers).values([
    { teamId: teamA, userId: "u1", role: "owner" },
    { teamId: teamB, userId: "u1", role: "owner" },
  ]);
});
afterAll(() => close());

describe("overview.get", () => {
  it("counts unread per inbox across the user's teams only, people before machines", async () => {
    const a = await inbox(teamA, "hello@a.example.com");
    const b = await inbox(teamB, "support@b.example.com");
    const c = await inbox(other, "hello@other.example.com");
    await mail(teamA, a, "ada@client.com", false);
    await mail(teamA, a, "known@client.com", false);
    await mail(teamA, a, "read@client.com", true);
    await mail(teamB, b, "noreply@service.com", false);
    await mail(other, c, "secret@elsewhere.com", false);

    const result = await callerFor(teamA).overview.get();
    expect(result.totalUnread).toBe(3);
    expect(result.teams.map((t) => [t.name, t.unread])).toEqual([
      ["team-a", 2],
      ["team-b", 1],
    ]);
    expect(result.teams[0]?.inboxes).toMatchObject([{ address: "hello@a.example.com", unread: 2 }]);
    expect(result.unread.map((m) => [m.from, m.priority]).sort()).toEqual([
      ["ada@client.com", "person"],
      ["known@client.com", "reply"],
      ["noreply@service.com", "automated"],
    ]);
    expect(JSON.stringify(result)).not.toContain("elsewhere");
  });
});

describe("the mail view across inboxes", () => {
  it("merges the team's inboxes, names each row's inbox, and leaves other teams out", async () => {
    vi.stubEnv("RECEIVING_MX_HOST", "mx.example.net");
    const second = await inbox(teamA, "sales@a2.example.com");
    await mail(teamA, second, "lead@prospect.com", false);
    const result = await callerFor(teamA).inboxes.threads.listAll({ folder: "inbox", limit: 40 });
    const addresses = new Set(result.items.map((item) => item.inbox_address));
    expect(addresses).toEqual(new Set(["hello@a.example.com", "sales@a2.example.com"]));
    expect(result.items.length).toBe(4);
    expect(JSON.stringify(result)).not.toContain("elsewhere");
    expect(JSON.stringify(result)).not.toContain("b.example.com");
    const empty = await callerFor(teamA).inboxes.threads.listAll({ folder: "trash", limit: 40 });
    expect(empty.items).toEqual([]);
  });
});

describe("growth lists run against a real database", () => {
  it("forms, automations, site and media", async () => {
    const caller = callerFor(teamA);
    const form = await caller.growth.forms.create({ name: "Weekly", from: "hello@a.example.com" });
    const forms = await caller.growth.forms.list();
    expect(forms.forms).toMatchObject([
      { name: "Weekly", signups: 0, confirmed: 0, topicName: "Weekly" },
    ]);
    const [template] = await db
      .insert(schema.templates)
      .values({ teamId: teamA, name: "Welcome", subject: "Hi", html: "<p>hi</p>" })
      .returning({ id: schema.templates.id });
    const topicId = forms.forms[0]?.topicId ?? "";
    const created = await caller.growth.automations.create({
      name: "Series",
      from: "hello@a.example.com",
      topicId,
      formId: form.id,
      flow: [
        { id: "e1", kind: "email", templateId: template?.id ?? "" },
        { id: "w1", kind: "wait", minutes: 60 },
        {
          id: "c1",
          kind: "condition",
          test: { type: "opened_last_email" },
          yes: [],
          no: [{ id: "e2", kind: "email", templateId: template?.id ?? "" }],
        },
      ],
    });
    await caller.growth.automations.setStatus({ id: created.id, status: "active" });
    const automations = await caller.growth.automations.list();
    expect(automations).toMatchObject([
      { name: "Series", status: "active", steps: 4, active: 0, emailsSent: 0, formName: "Weekly" },
    ]);
    await expect(
      caller.growth.automations.create({
        name: "Bad",
        from: "hello@a.example.com",
        topicId,
        formId: null,
        flow: [{ id: "w", kind: "wait", minutes: 5 }],
      }),
    ).rejects.toThrow(/email/);

    await caller.growth.site.save({
      slug: "The Weekly!",
      title: "The Weekly",
      enabled: true,
      formId: form.id,
      cleanupAfterDays: null,
      analytics: { plausible: "a.example.com" },
    });
    const site = await caller.growth.site.get();
    expect(site.site).toMatchObject({
      slug: "the-weekly",
      analytics: { plausible: "a.example.com" },
    });
    expect((await caller.growth.media.list()).files).toEqual([]);
  });
});
