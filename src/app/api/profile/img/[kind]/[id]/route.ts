import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";

/** A picture uploaded for the profile site (a car or a partner logo). The URL carries ?v=<version>. */
export async function GET(req: Request, ctx: RouteContext<"/api/profile/img/[kind]/[id]">) {
  const { kind, id } = await ctx.params;
  if ((kind !== "car" && kind !== "partner") || !/^[A-Za-z0-9_-]{1,40}$/.test(id)) return new Response("Not found", { status: 404 });
  const [a] = await db.select({ mime: s.assets.mime, data: s.assets.data }).from(s.assets).where(eq(s.assets.key, `profile:${kind}:${id}`)).limit(1);
  if (!a) return new Response("Not found", { status: 404 });
  const versioned = new URL(req.url).searchParams.has("v");
  return new Response(new Uint8Array(a.data), {
    headers: {
      "Content-Type": a.mime,
      "Cache-Control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
