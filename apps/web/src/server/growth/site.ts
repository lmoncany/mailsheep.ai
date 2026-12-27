import { applyMergeFields, escapeHtml } from "@millionsend/core";
import { getDb, schema } from "@millionsend/db";
import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import { appBaseUrl } from "@/lib/api-base-url";

export interface PublicSite {
  teamId: string;
  slug: string;
  title: string;
  description: string | null;
  formId: string | null;
  language: string;
  url: string;
  /** Analytics ids the team set: ga, plausible, datafast. */
  analytics: Record<string, string>;
}

/**
 * The script tags of the analytics tools a site turned on. Ids were checked
 * when saved and are checked again here: they go into markup.
 */
export function analyticsHead(site: PublicSite): string {
  const { ga, plausible, datafast } = site.analytics;
  let host = "";
  try {
    host = new URL(site.url).host;
  } catch {}
  const tags: string[] = [];
  if (plausible && /^[a-z0-9.-]{3,100}$/i.test(plausible)) {
    tags.push(
      `<script defer data-domain="${plausible}" src="https://plausible.io/js/script.js"></script>`,
    );
  }
  if (datafast && /^[A-Za-z0-9_-]{4,64}$/.test(datafast)) {
    tags.push(
      `<script defer data-website-id="${datafast}" data-domain="${host}" src="https://datafa.st/js/script.js"></script>`,
    );
  }
  if (ga && /^G-[A-Z0-9]{4,20}$/.test(ga)) {
    tags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga}"></script><script src="/n/${site.slug}/a.js"></script>`,
    );
  }
  return tags.join("");
}

/** An enabled newsletter website by its address, or null. */
export async function findSite(slug: string): Promise<PublicSite | null> {
  if (!/^[a-z0-9-]{2,60}$/i.test(slug)) return null;
  const s = schema.newsletterSites;
  const f = schema.signupForms;
  const [row] = await getDb()
    .select({
      teamId: s.teamId,
      slug: s.slug,
      title: s.title,
      description: s.description,
      formId: s.formId,
      language: f.language,
      analytics: s.analytics,
    })
    .from(s)
    .leftJoin(f, eq(f.id, s.formId))
    .where(and(sql`lower(${s.slug}) = ${slug.toLowerCase()}`, eq(s.enabled, true)))
    .limit(1);
  if (!row) return null;
  return {
    ...row,
    language: row.language ?? "en",
    url: `${appBaseUrl().replace(/\/$/, "")}/n/${row.slug}`,
  };
}

/** The issues a site shows: sent broadcasts its team chose to publish, newest first. */
export async function listIssues(teamId: string, limit = 200) {
  const b = schema.broadcasts;
  return getDb()
    .select({
      id: b.id,
      subject: b.subject,
      previewText: b.previewText,
      sentAt: b.sentAt,
      publishedAt: b.publishedAt,
    })
    .from(b)
    .where(and(eq(b.teamId, teamId), eq(b.status, "sent"), isNotNull(b.publishedAt)))
    .orderBy(desc(b.sentAt))
    .limit(limit);
}

export async function findIssue(teamId: string, id: string) {
  const b = schema.broadcasts;
  const [row] = await getDb()
    .select({
      id: b.id,
      subject: b.subject,
      previewText: b.previewText,
      html: b.html,
      text: b.text,
      sentAt: b.sentAt,
    })
    .from(b)
    .where(and(eq(b.id, id), eq(b.teamId, teamId), eq(b.status, "sent"), isNotNull(b.publishedAt)))
    .limit(1);
  return row ?? null;
}

const NOBODY = { email: "", firstName: null, lastName: null, properties: {} };

/** A subject as the public sees it: merge fields fall back, as for a contact with no data. */
export const publicText = (value: string) => applyMergeFields(value, NOBODY, { html: false });

/**
 * An issue's email HTML as a public page: no reader's data (merge fields
 * fall back), and the unsubscribe link, which belongs to one recipient,
 * points at the site instead. The page's headers (next.config) allow no
 * script, so the author's HTML can't run any.
 */
export function publicIssueHtml(
  html: string,
  site: PublicSite,
  issue: { id: string; subject: string; previewText: string | null },
): string {
  const body = applyMergeFields(
    html.replace(/\{\{\{\s*(?:RESEND_)?UNSUBSCRIBE_URL\s*\}\}\}/g, site.url),
    NOBODY,
    { html: true },
  );
  const subject = publicText(issue.subject);
  const bar = `<div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:14px;background:#1a1a1a;color:#ffffff;padding:12px 16px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><a href="/n/${escapeHtml(site.slug)}" style="color:#ffffff;text-decoration:none;font-weight:600">← ${escapeHtml(site.title)}</a>${
    site.formId
      ? `<a href="/f/${site.formId}" style="color:#ffffff;font-weight:600">Subscribe</a>`
      : ""
  }</div>`;
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(subject)} · ${escapeHtml(site.title)}</title><meta property="og:title" content="${escapeHtml(subject)}"><meta property="og:type" content="article"><meta property="og:site_name" content="${escapeHtml(site.title)}"><meta property="og:image" content="${escapeHtml(site.url)}/${issue.id}/og.png"><meta name="twitter:card" content="summary_large_image">${analyticsHead(site)}${
    issue.previewText
      ? `<meta name="description" content="${escapeHtml(publicText(issue.previewText))}"><meta property="og:description" content="${escapeHtml(publicText(issue.previewText))}">`
      : ""
  }`;
  const bodyOpen = body.search(/<body/i);
  if (bodyOpen === -1) {
    return `<!doctype html><html><head>${head}</head><body style="margin:0">${bar}${body}</body></html>`;
  }
  const at = body.indexOf(">", bodyOpen) + 1;
  const withBar = body.slice(0, at) + bar + body.slice(at);
  const headOpen = withBar.search(/<head[^>]*>/i);
  if (headOpen === -1) return withBar.replace(/<body/i, `<head>${head}</head><body`);
  const headAt = withBar.indexOf(">", headOpen) + 1;
  return withBar.slice(0, headAt) + head + withBar.slice(headAt);
}
