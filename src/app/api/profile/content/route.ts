import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { cached } from "@/lib/memo";
import { parseProfile, publicProfile } from "@/lib/profile";

/** What the company profile site (/profile) shows: contact, numbers, cars, services, partners */
export async function GET() {
  try {
    const body = await cached("profile:public", async () => {
      const [row] = await db.select({ value: s.settings.value }).from(s.settings).where(eq(s.settings.key, "profile_content")).limit(1);
      return publicProfile(parseProfile(row?.value));
    });
    return Response.json(body, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=300" } });
  } catch {
    // the site then shows the content it carries itself
    return new Response("Unavailable", { status: 503 });
  }
}
