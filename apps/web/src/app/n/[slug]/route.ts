import { escapeHtml, formCopy } from "@millionsend/core";
import { notFound, page } from "@/server/growth/public";
import { analyticsHead, findSite, listIssues, publicText } from "@/server/growth/site";

// Read from the database on every request: never prerendered at build.
export const dynamic = "force-dynamic";

/** A team's public newsletter website: what it is, how to subscribe, and every issue it published. */
export async function GET(_request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const site = await findSite((await ctx.params).slug);
  if (!site) return notFound();
  const issues = await listIssues(site.teamId);
  const copy = formCopy(site.language, site.title);
  const date = new Intl.DateTimeFormat(site.language, { dateStyle: "long" });
  const list = issues
    .map(
      (issue) =>
        `<li><a href="/n/${escapeHtml(site.slug)}/${issue.id}">${escapeHtml(publicText(issue.subject))}${
          issue.sentAt
            ? `<time datetime="${issue.sentAt.toISOString()}">${escapeHtml(date.format(issue.sentAt))}</time>`
            : ""
        }</a></li>`,
    )
    .join("");
  const description = site.description ?? "";
  return page({
    title: site.title,
    lang: site.language,
    index: true,
    headers: { "cache-control": "public, max-age=300" },
    head: `<meta name="description" content="${escapeHtml(description)}"><meta property="og:title" content="${escapeHtml(site.title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:type" content="website"><meta property="og:image" content="${escapeHtml(site.url)}/og.png"><meta name="twitter:card" content="summary_large_image">${analyticsHead(site)}<link rel="canonical" href="${escapeHtml(site.url)}"><link rel="alternate" type="application/rss+xml" title="${escapeHtml(site.title)}" href="${escapeHtml(site.url)}/rss.xml">`,
    body: `<header class="site"><h1>${escapeHtml(site.title)}</h1>${description ? `<p>${escapeHtml(description)}</p>` : ""}</header><main class="wide" style="padding-top:16px">${
      site.formId
        ? `<div class="card"><form method="post" action="/f/${site.formId}/subscribe"><label for="e">${escapeHtml(copy.emailLabel)}</label><input id="e" type="email" name="email" autocomplete="email" required maxlength="320"><div class="hp" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div><button type="submit">${escapeHtml(copy.button)}</button></form></div>`
        : ""
    }<ul class="issues">${list}</ul><p class="muted"><a href="/n/${escapeHtml(site.slug)}/rss.xml">RSS</a></p></main>`,
  });
}
