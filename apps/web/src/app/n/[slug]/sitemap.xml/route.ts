import { findSite, listIssues } from "@/server/growth/site";

// Read from the database on every request: never prerendered at build.
export const dynamic = "force-dynamic";

export async function GET(_request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const site = await findSite((await ctx.params).slug);
  if (!site) return new Response(null, { status: 404 });
  const issues = await listIssues(site.teamId, 1000);
  const urls = [
    `<url><loc>${site.url}</loc></url>`,
    ...issues.map(
      (issue) =>
        `<url><loc>${site.url}/${issue.id}</loc>${issue.sentAt ? `<lastmod>${issue.sentAt.toISOString()}</lastmod>` : ""}</url>`,
    ),
  ].join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    {
      headers: {
        "content-type": "application/xml; charset=utf-8",
        "cache-control": "public, max-age=300",
      },
    },
  );
}
