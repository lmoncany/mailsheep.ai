import type { SystemMailMessage } from "@millionsend/core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sent: SystemMailMessage[] = [];
let fail = false;
let reachable = true;
vi.mock("@/server/system-mail", () => ({
  awsCredentialsConfigured: () => reachable,
  defaultSystemMailDeps: {
    send: async (message: SystemMailMessage) => {
      if (fail) throw new Error("ses down");
      sent.push(message);
    },
  },
}));

const good = {
  name: "Ada Lovelace",
  email: "Ada@Example.com",
  product: "https://engine.example",
  volume: 20_000,
  website: "",
};
let plan: string;
let POST: (request: Request) => Promise<Response>;

const post = (body: unknown, headers: Record<string, string> = {}) =>
  POST(
    new Request("https://app.example.com/api/access-request", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": "203.0.113.9", ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );

beforeEach(async () => {
  vi.stubEnv("LANDING_PAGE", "true");
  vi.stubEnv("ALLOW_SIGNUP", "false");
  vi.stubEnv("AUTH_EMAIL_FROM", "Mailsheep <no-reply@mail.example.com>");
  vi.stubEnv("ACCESS_REQUEST_EMAIL", "hello@operator.example");
  sent.length = 0;
  fail = false;
  reachable = true;
  // Fresh limiter windows for each test.
  vi.resetModules();
  ({ POST } = await import("@/app/api/access-request/route"));
  const { PAID_RUNGS } = await import("@millionsend/core/plans");
  plan = PAID_RUNGS[0]?.key ?? "";
});

afterEach(() => vi.unstubAllEnvs());

describe("access requests", () => {
  it("emails the operator, with replies going to the person who asked", async () => {
    expect((await post({ ...good, plan })).status).toBe(202);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      to: "hello@operator.example",
      replyTo: "ada@example.com",
      subject: "Access request: Ada Lovelace",
      kind: "access_request",
    });
    expect(sent[0]?.text).toContain("Product: https://engine.example");
    expect(sent[0]?.text).toContain("Emails a month: 20,000");
  });

  it("keeps line breaks out of the subject and markup out of the html", async () => {
    await post({ ...good, plan, name: "Ada\r\nBcc: x@y.example", product: "<img src=x>" });
    expect(sent[0]?.subject).toBe("Access request: Ada Bcc: x@y.example");
    expect(sent[0]?.html).not.toContain("<img src=x>");
  });

  it("answers a bot that fills the hidden field and sends nothing", async () => {
    expect((await post({ ...good, plan, website: "spam" })).status).toBe(202);
    expect(sent).toHaveLength(0);
  });

  it.each([
    ["a bad address", { email: "nope" }],
    ["an unknown plan", { plan: "free-forever" }],
    ["an empty name", { name: "  " }],
    ["no volume", { volume: 0 }],
  ])("refuses %s", async (_, change) => {
    expect((await post({ ...good, plan, ...change })).status).toBe(422);
    expect(sent).toHaveLength(0);
  });

  it("refuses broken JSON, other content types and oversized bodies", async () => {
    expect((await post("{")).status).toBe(422);
    expect((await post("null")).status).toBe(422);
    expect((await post({ ...good, plan }, { "content-type": "text/plain" })).status).toBe(415);
    expect((await post({ ...good, plan, product: "x".repeat(9_000) })).status).toBe(413);
    expect(sent).toHaveLength(0);
  });

  it("stops one client after five in an hour, and not the next", async () => {
    for (let i = 0; i < 5; i++) expect((await post({ ...good, plan })).status).toBe(202);
    const refused = await post({ ...good, plan });
    expect(refused.status).toBe(429);
    expect(Number(refused.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await post({ ...good, plan }, { "x-forwarded-for": "203.0.113.10" })).status).toBe(202);
  });

  it("says so when the mail could not be sent", async () => {
    fail = true;
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await post({ ...good, plan })).status).toBe(503);
  });

  it("sends from the reader's own domain when there is no account sender", async () => {
    vi.stubEnv("AUTH_EMAIL_FROM", "");
    vi.stubEnv("NOTIFICATIONS_EMAIL_FROM", "");
    expect((await post({ ...good, plan })).status).toBe(202);
    expect(sent[0]?.from).toBe("Mailsheep <no-reply@operator.example>");
  });

  it("is off when no mail can be sent at all", async () => {
    reachable = false;
    expect((await post({ ...good, plan })).status).toBe(404);
  });

  it("is off once sign-up opens, or with nobody to read the requests", async () => {
    vi.stubEnv("ALLOW_SIGNUP", "true");
    expect((await post({ ...good, plan })).status).toBe(404);
    vi.stubEnv("ALLOW_SIGNUP", "false");
    vi.stubEnv("ACCESS_REQUEST_EMAIL", "");
    expect((await post({ ...good, plan })).status).toBe(404);
  });
});
