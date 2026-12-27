import { shareImage } from "@/server/growth/share-image";
import { findSite } from "@/server/growth/site";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, ctx: { params: Promise<{ slug: string }> }) {
  const site = await findSite((await ctx.params).slug);
  if (!site) return new Response(null, { status: 404 });
  return shareImage({ site: "Newsletter", title: site.title, subtitle: site.description });
}
