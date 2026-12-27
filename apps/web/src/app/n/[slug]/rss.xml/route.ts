import { escapeHtml } from "@millionsend/core";
import { findSite, listIssues, publicText } from "@/server/growth/site";

// Read from the database on every request: never prerendered at build.
export const dynamic = "force-dynamic";

export async function GET(_request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const site = await findSite((await ctx.params).slug);
  if (!site) return new Response(null, { status: 404 });
  const issues = await listIssues(site.teamId, 50);
  const items = issues
    .map(
      (issue) =>
        `<item><title>${escapeHtml(publicText(issue.subject))}</title><link>${site.url}/${issue.id}</link><guid isPermaLink="true">${site.url}/${issue.id}</guid>${
          issue.sentAt ? `<pubDate>${issue.sentAt.toUTCString()}</pubDate>` : ""
        }${issue.previewText ? `<description>${escapeHtml(publicText(issue.previewText))}</description>` : ""}</item>`,
    )
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escapeHtml(site.title)}</title><link>${site.url}</link><description>${escapeHtml(site.description ?? site.title)}</description><language>${escapeHtml(site.language)}</language>${items}</channel></rss>`;
  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}
