import { escapeHtml, formCopy, keepSubscribed, verifyKeepToken } from "@millionsend/core";
import { getDb, schema } from "@millionsend/db";
import { eq } from "drizzle-orm";
import { keepKey, notFound, page } from "@/server/growth/public";

async function target(token: string) {
  const key = keepKey();
  const contactId = key ? verifyKeepToken(token, key) : null;
  if (!contactId) return null;
  const db = getDb();
  const c = schema.contacts;
  const site = schema.newsletterSites;
  const f = schema.signupForms;
  const [row] = await db
    .select({ id: c.id, title: site.title, teamName: schema.teams.name, language: f.language })
    .from(c)
    .innerJoin(schema.teams, eq(schema.teams.id, c.teamId))
    .leftJoin(site, eq(site.teamId, c.teamId))
    .leftJoin(f, eq(f.id, site.formId))
    .where(eq(c.id, contactId))
    .limit(1);
  if (!row) return null;
  return {
    db,
    id: row.id,
    copy: formCopy(row.language ?? "en", row.title ?? row.teamName),
    language: row.language ?? "en",
  };
}

/** The "keep me subscribed" link of a list-cleanup email. As with confirmation, only the button acts. */
export async function GET(_request: Request, ctx: { params: Promise<{ token: string }> }) {
  const found = await target((await ctx.params).token);
  if (!found) return notFound();
  return page({
    title: found.copy.cleanupSubject,
    lang: found.language,
    body: `<main><div class="card"><h1>${escapeHtml(found.copy.cleanupSubject)}</h1><form method="post"><button type="submit">${escapeHtml(found.copy.cleanupButton)}</button></form></div></main>`,
  });
}

export async function POST(_request: Request, ctx: { params: Promise<{ token: string }> }) {
  const found = await target((await ctx.params).token);
  if (!found) return notFound();
  await keepSubscribed(found.db, found.id);
  return page({
    title: found.copy.keepTitle,
    lang: found.language,
    body: `<main><div class="card"><h1>${escapeHtml(found.copy.keepTitle)}</h1><p>${escapeHtml(found.copy.keepBody)}</p></div></main>`,
  });
}
