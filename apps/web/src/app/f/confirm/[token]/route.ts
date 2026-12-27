import { confirmSignup, escapeHtml, findPendingSignup, formCopy } from "@millionsend/core";
import { getDb } from "@millionsend/db";
import { message, page } from "@/server/growth/public";

const expired = () => {
  const copy = formCopy("en", "");
  return message(copy.expiredTitle, copy.expiredBody, "en", 404);
};

/**
 * The emailed link opens a page with one button. Only the button's POST
 * confirms: mail scanners follow links, and a scanner must not subscribe
 * anyone.
 */
export async function GET(_request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const pending = await findPendingSignup(getDb(), token);
  if (!pending) return expired();
  const copy = formCopy(pending.language, pending.formName);
  if (pending.confirmed) return message(copy.confirmedTitle, copy.confirmedBody, pending.language);
  return page({
    title: copy.confirmPageTitle,
    lang: pending.language,
    body: `<main><div class="card"><h1>${escapeHtml(copy.confirmPageTitle)}</h1><p>${escapeHtml(copy.confirmPageBody)}</p><form method="post"><button type="submit">${escapeHtml(copy.confirmButton)}</button></form></div></main>`,
  });
}

export async function POST(_request: Request, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const db = getDb();
  const pending = await findPendingSignup(db, token);
  const done = pending ? await confirmSignup(db, token) : null;
  if (!pending || !done) return expired();
  if (done.redirectUrl) return Response.redirect(done.redirectUrl, 303);
  const copy = formCopy(pending.language, pending.formName);
  return message(copy.confirmedTitle, copy.confirmedBody, pending.language);
}
