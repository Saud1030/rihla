import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { authorizeUrl, outlookConfigured } from "@/lib/outlook";

/** The owner opens this once to connect the Outlook mailbox. */
export async function GET() {
  const me = await getSession();
  if (me?.role !== "owner") return new Response("Not found", { status: 404 });
  if (!outlookConfigured()) return new Response("MS_CLIENT_ID and MS_CLIENT_SECRET are not set", { status: 400 });
  const state = randomBytes(24).toString("hex");
  (await cookies()).set("outlook_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/admin/outlook", maxAge: 600 });
  return Response.redirect(authorizeUrl(state), 302);
}
