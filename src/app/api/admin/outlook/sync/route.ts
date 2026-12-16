import { timingSafeEqual } from "node:crypto";
import { getSession } from "@/lib/auth";
import { syncOutlook } from "@/lib/outlook";

function cronAllowed(req: Request) {
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  return !!secret && got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

/** Read new emails now: GET with the cron secret, or POST by a signed-in owner. */
export async function GET(req: Request) {
  if (!cronAllowed(req)) return new Response("Not found", { status: 404 });
  return Response.json(await syncOutlook());
}

export async function POST(req: Request) {
  const me = await getSession();
  if (me?.role !== "owner") return new Response("Not found", { status: 404 });
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== (req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) return new Response("Forbidden", { status: 403 });
  return Response.json(await syncOutlook());
}
