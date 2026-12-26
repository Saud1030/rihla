import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";

/** A package photo uploaded in Admin -> Packages. The URL carries ?v=<version>, so it can be cached for a long time. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const { id, n } = await params;
  if (!/^\d{1,9}$/.test(id) || !/^[1-9]$/.test(n)) return new Response("Not found", { status: 404 });
  const [row] = await db.select().from(s.assets).where(eq(s.assets.key, `package:${id}:${n}`)).limit(1);
  if (!row) return new Response("Not found", { status: 404 });
  const versioned = new URL(req.url).searchParams.has("v");
  return new Response(new Uint8Array(row.data), {
    headers: {
      "Content-Type": row.mime,
      "Cache-Control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
