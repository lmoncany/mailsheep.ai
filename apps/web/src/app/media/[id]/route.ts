import { getDb, schema } from "@millionsend/db";
import { eq } from "drizzle-orm";
import { UUID } from "@/server/growth/public";
import { MEDIA_TYPES } from "@/server/routers/growth";

/** An uploaded image, public so a mail client can load it. The id is unguessable; the type is one of four image types. */
export async function GET(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!UUID.test(id)) return new Response(null, { status: 404 });
  const m = schema.mediaFiles;
  const [file] = await getDb()
    .select({ contentType: m.contentType, data: m.data })
    .from(m)
    .where(eq(m.id, id))
    .limit(1);
  if (!file || !(MEDIA_TYPES as readonly string[]).includes(file.contentType)) {
    return new Response(null, { status: 404 });
  }
  return new Response(Buffer.from(file.data, "base64"), {
    headers: {
      "content-type": file.contentType,
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cross-origin-resource-policy": "cross-origin",
    },
  });
}
