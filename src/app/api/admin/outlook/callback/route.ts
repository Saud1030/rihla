import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { connectWithCode, syncOutlook } from "@/lib/outlook";

export async function GET(req: Request) {
  const me = await getSession();
  if (me?.role !== "owner") return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const jar = await cookies();
  const expected = jar.get("outlook_state")?.value;
  jar.delete("outlook_state");
  const code = url.searchParams.get("code");
  if (!code || !expected || url.searchParams.get("state") !== expected) {
    return new Response(`Outlook connection failed: ${url.searchParams.get("error_description") ?? "invalid request"}`, { status: 400 });
  }
  try {
    await connectWithCode(code);
    await syncOutlook();
  } catch (e) {
    return new Response(`Outlook connection failed: ${e instanceof Error ? e.message : "error"}`, { status: 500 });
  }
  return Response.redirect(new URL("/admin", url.origin), 302);
}
