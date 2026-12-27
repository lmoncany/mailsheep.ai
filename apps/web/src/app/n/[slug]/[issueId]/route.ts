import { escapeHtml } from "@millionsend/core";
import { notFound, UUID } from "@/server/growth/public";
import { findIssue, findSite, publicIssueHtml } from "@/server/growth/site";

// Read from the database on every request: never prerendered at build.
export const dynamic = "force-dynamic";

/** One published issue, shown as the email it was. */
export async function GET(
  _request: Request,
  ctx: { params: Promise<{ slug: string; issueId: string }> },
) {
  const { slug, issueId } = await ctx.params;
  if (!UUID.test(issueId)) return notFound();
  const site = await findSite(slug);
  const issue = site ? await findIssue(site.teamId, issueId) : null;
  if (!site || !issue) return notFound();
  const html =
    issue.html ??
    `<html><body><pre style="white-space:pre-wrap;font-family:inherit;max-width:640px;margin:24px auto;padding:0 16px">${escapeHtml(issue.text ?? "")}</pre></body></html>`;
  return new Response(publicIssueHtml(html, site, issue), {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
