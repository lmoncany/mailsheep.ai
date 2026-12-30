import { createFixedWindowLimiter } from "@millionsend/core";
import {
  accessRequestInput,
  accessRequestRecipient,
  buildAccessRequestEmail,
} from "@/server/access-request";
import { defaultSystemMailDeps } from "@/server/system-mail";
import { clientIp } from "@/server/trusted-proxies";
import { verifyTurnstile } from "@/server/turnstile";

/**
 * An access request from the landing page's pricing form, emailed to the
 * operator. JSON only and no CORS headers, so another site's page cannot
 * post here. Mail goes to the one configured address and never to the
 * address typed in, so nobody can use this to write to a stranger.
 */
const HOUR = 60 * 60 * 1000;
const MAX_BODY = 8_000;
const perClient = createFixedWindowLimiter(5, HOUR);
const perInstance = createFixedWindowLimiter(30, HOUR);

const refuse = (status: number, error: string, headers?: Record<string, string>) =>
  Response.json({ error }, { status, ...(headers ? { headers } : {}) });

export async function POST(request: Request) {
  const to = accessRequestRecipient();
  if (!to) return new Response(null, { status: 404 });
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return refuse(415, "invalid");
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return refuse(413, "invalid");
  const wait = perClient(clientIp(request.headers) ?? "unknown");
  if (wait !== null) return refuse(429, "rate_limited", { "retry-after": String(wait) });

  const body = await request.text().catch(() => "");
  if (body.length > MAX_BODY) return refuse(413, "invalid");
  let raw: Record<string, unknown> | null = null;
  try {
    raw = JSON.parse(body);
  } catch {
    // Falls through as null, which the schema refuses.
  }
  // A filled honeypot is a bot: it gets the answer a person would, and nothing is sent.
  if (typeof raw?.website === "string" && raw.website.trim() !== "") {
    return Response.json({ ok: true }, { status: 202 });
  }
  const parsed = accessRequestInput.safeParse(raw);
  if (!parsed.success) return refuse(422, "invalid");
  const token = raw?.["cf-turnstile-response"];
  if (!(await verifyTurnstile(typeof token === "string" ? token : undefined))) {
    return refuse(403, "captcha");
  }
  const instanceWait = perInstance("all");
  if (instanceWait !== null) {
    return refuse(429, "rate_limited", { "retry-after": String(instanceWait) });
  }
  try {
    // Awaited: the person is only told it arrived once the mail is accepted.
    await defaultSystemMailDeps.send(buildAccessRequestEmail(to, parsed.data));
  } catch (error) {
    console.error("access request email failed to send", error);
    return refuse(503, "unavailable");
  }
  return Response.json({ ok: true }, { status: 202 });
}
