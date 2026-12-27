import { submitSignup } from "@millionsend/core";
import { getDb, schema } from "@millionsend/db";
import { eq } from "drizzle-orm";
import { appBaseUrl } from "@/lib/api-base-url";
import { readFormFields } from "@/lib/form-fields";
import { growthDeps, UUID } from "@/server/growth/public";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type",
};

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

/**
 * A signup, from the hosted form, a plain HTML form on any site, or a JSON
 * call (`{"email": "...", "first_name": "..."}`, answered in JSON). The form
 * id is the only credential, as on any public signup form; what keeps it from
 * abuse is that nobody joins the list before clicking the emailed link, and
 * the hourly cap on those emails.
 */
export async function POST(request: Request, ctx: { params: Promise<{ formId: string }> }) {
  const { formId } = await ctx.params;
  const wantsJson = (request.headers.get("content-type") ?? "").includes("application/json");
  const json = (status: number, body: Record<string, string>) =>
    Response.json(body, { status, headers: CORS });
  if (!UUID.test(formId)) {
    return wantsJson ? json(404, { status: "not_found" }) : new Response(null, { status: 404 });
  }

  let email = "";
  let firstName: string | undefined;
  let honeypot = "";
  if (wantsJson) {
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    email = typeof body?.email === "string" ? body.email : "";
    firstName = typeof body?.first_name === "string" ? body.first_name : undefined;
    honeypot = typeof body?.website === "string" ? body.website : "";
  } else {
    const fields = await readFormFields(request);
    email = fields.get("email") ?? "";
    firstName = fields.get("first_name") ?? undefined;
    honeypot = fields.get("website") ?? "";
  }

  // A filled honeypot is a bot: it gets the answer a person would, and nothing happens.
  const outcome =
    honeypot.trim() !== ""
      ? ({ status: "pending" } as const)
      : await submitSignup(growthDeps(), formId, { email: email.slice(0, 320), firstName });

  if (wantsJson) {
    if (outcome.status === "not_found") return json(404, { status: "not_found" });
    if (outcome.status === "invalid_email") return json(422, { status: "invalid_email" });
    if (outcome.status === "unavailable") return json(503, { status: "unavailable" });
    return json(200, { status: outcome.status });
  }
  if (outcome.status === "not_found") return new Response(null, { status: 404 });
  const embed = new URL(request.url).searchParams.get("embed") === "1";
  const back = (state: string) =>
    Response.redirect(
      new URL(`/f/${formId}?s=${state}${embed ? "&embed=1" : ""}`, appBaseUrl()),
      303,
    );
  if (outcome.status === "invalid_email") return back("invalid");
  if (outcome.status === "unavailable") return back("busy");
  // With confirmed opt-in off, the signup is complete: the form's own landing page, when it has one.
  if (outcome.status === "confirmed") {
    const f = schema.signupForms;
    const [form] = await getDb()
      .select({ redirectUrl: f.redirectUrl })
      .from(f)
      .where(eq(f.id, formId));
    if (form?.redirectUrl) return Response.redirect(form.redirectUrl, 303);
  }
  return back(outcome.status);
}
