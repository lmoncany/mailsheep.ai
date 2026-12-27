import { UUID } from "@/server/growth/public";
import { shareImage } from "@/server/growth/share-image";
import { findIssue, findSite, publicText } from "@/server/growth/site";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ slug: string; issueId: string }> },
) {
  const { slug, issueId } = await ctx.params;
  if (!UUID.test(issueId)) return new Response(null, { status: 404 });
  const site = await findSite(slug);
  const issue = site ? await findIssue(site.teamId, issueId) : null;
  if (!site || !issue) return new Response(null, { status: 404 });
  return shareImage({
    site: site.title,
    title: publicText(issue.subject),
    subtitle: issue.previewText ? publicText(issue.previewText) : null,
  });
}
