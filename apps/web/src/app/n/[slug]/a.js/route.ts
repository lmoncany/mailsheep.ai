import { findSite } from "@/server/growth/site";

export const dynamic = "force-dynamic";

/**
 * Google Analytics needs a few lines of setup script. The website's pages
 * allow no inline script (they show the team's own email HTML), so the setup
 * is served from here, as a file.
 */
export async function GET(_request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const site = await findSite((await ctx.params).slug);
  const ga = site?.analytics.ga;
  const body =
    ga && /^G-[A-Z0-9]{4,20}$/.test(ga)
      ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config",${JSON.stringify(ga)});`
      : "";
  return new Response(body, {
    headers: {
      "content-type": "text/javascript; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
    },
  });
}
