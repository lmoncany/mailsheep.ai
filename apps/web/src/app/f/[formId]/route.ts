import { escapeHtml, formCopy } from "@millionsend/core";
import { getDb, schema } from "@millionsend/db";
import { eq } from "drizzle-orm";
import { notFound, page, UUID } from "@/server/growth/public";

/**
 * The hosted signup form. Public, and built to be embedded: it has no script,
 * and the page's headers (next.config) let any site frame it.
 */
export async function GET(request: Request, ctx: { params: Promise<{ formId: string }> }) {
  const { formId } = await ctx.params;
  if (!UUID.test(formId)) return notFound();
  const f = schema.signupForms;
  const [form] = await getDb().select().from(f).where(eq(f.id, formId)).limit(1);
  if (!form) return notFound();
  const copy = formCopy(form.language, form.name);
  const url = new URL(request.url);
  const state = url.searchParams.get("s");
  const embedded = url.searchParams.get("embed") === "1";
  const heading = form.heading || copy.heading;
  const card =
    state === "pending" || state === "confirmed"
      ? `<h1>${escapeHtml(state === "pending" ? copy.pendingTitle : copy.confirmedTitle)}</h1><p>${escapeHtml(
          form.successMessage || (state === "pending" ? copy.pendingBody : copy.confirmedBody),
        )}</p>`
      : `<h1>${escapeHtml(heading)}</h1>${form.description ? `<p>${escapeHtml(form.description)}</p>` : ""}${
          state === "invalid" ? `<p class="error">${escapeHtml(copy.invalidEmail)}</p>` : ""
        }${state === "busy" ? '<p class="error">Please try again in a few minutes.</p>' : ""}<form method="post" action="/f/${form.id}/subscribe${embedded ? "?embed=1" : ""}">${
          form.collectName
            ? `<label for="n">${escapeHtml(copy.nameLabel)}</label><input id="n" type="text" name="first_name" autocomplete="given-name" maxlength="100">`
            : ""
        }<label for="e">${escapeHtml(copy.emailLabel)}</label><input id="e" type="email" name="email" autocomplete="email" required maxlength="320"><div class="hp" aria-hidden="true"><label for="w">Website</label><input id="w" type="text" name="website" tabindex="-1" autocomplete="off"></div><button type="submit">${escapeHtml(
          form.buttonLabel || copy.button,
        )}</button></form>`;
  return page({
    title: heading,
    lang: form.language,
    body: `<main${embedded ? ' style="padding:0"' : ""}><div class="card">${card}</div></main>`,
  });
}
