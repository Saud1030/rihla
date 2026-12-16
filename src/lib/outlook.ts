import "server-only";
import { eq } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { notify, readSettings, companyName } from "./notify";

/**
 * Reads new emails from the company Outlook mailbox (Microsoft Graph, read-only) and saves them in
 * `inbound_emails`. Works with personal Outlook.com / Hotmail accounts and with work accounts.
 *
 * Needs MS_CLIENT_ID and MS_CLIENT_SECRET (an app registered in Azure, see README) and an owner
 * who connected the mailbox once from /api/admin/outlook/connect. The refresh token is kept in
 * `settings`. The app only asks for Mail.Read: it can never send or change an email.
 */

const AUTH = "https://login.microsoftonline.com/common/oauth2/v2.0";
const GRAPH = "https://graph.microsoft.com/v1.0";
const SCOPE = "offline_access User.Read Mail.Read";

const KEY_REFRESH = "outlook_refresh_token";
const KEY_ACCOUNT = "outlook_account";
const KEY_SINCE = "outlook_since";

export const outlookConfigured = () => !!(process.env.MS_CLIENT_ID && process.env.MS_CLIENT_SECRET);

export function redirectUri() {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  return `${base}/api/admin/outlook/callback`;
}

export function authorizeUrl(state: string) {
  const q = new URLSearchParams({
    client_id: process.env.MS_CLIENT_ID ?? "",
    response_type: "code",
    redirect_uri: redirectUri(),
    response_mode: "query",
    scope: SCOPE,
    state,
    prompt: "select_account",
  });
  return `${AUTH}/authorize?${q}`;
}

async function setSetting(key: string, value: string) {
  await db.insert(s.settings).values({ key, value }).onConflictDoUpdate({ target: s.settings.key, set: { value } });
}

async function tokenRequest(params: Record<string, string>) {
  const res = await fetch(`${AUTH}/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.MS_CLIENT_ID ?? "",
      client_secret: process.env.MS_CLIENT_SECRET ?? "",
      scope: SCOPE,
      ...params,
    }),
  });
  const data = (await res.json().catch(() => ({}))) as { access_token?: string; refresh_token?: string; error_description?: string };
  if (!res.ok || !data.access_token) throw new Error(data.error_description?.split("\r")[0] || `Microsoft sign-in failed (${res.status})`);
  return data as { access_token: string; refresh_token?: string };
}

/** Called once after the owner signs in at Microsoft */
export async function connectWithCode(code: string) {
  const tok = await tokenRequest({ grant_type: "authorization_code", code, redirect_uri: redirectUri() });
  if (!tok.refresh_token) throw new Error("Microsoft did not return a refresh token");
  await setSetting(KEY_REFRESH, tok.refresh_token);
  const me = await fetch(`${GRAPH}/me?$select=mail,userPrincipalName`, { headers: { authorization: `Bearer ${tok.access_token}` } })
    .then((r) => r.json() as Promise<{ mail?: string; userPrincipalName?: string }>)
    .catch(() => ({}) as { mail?: string; userPrincipalName?: string });
  await setSetting(KEY_ACCOUNT, me.mail || me.userPrincipalName || "");
  // only emails that arrive from now on are read, never the old mailbox
  await setSetting(KEY_SINCE, new Date().toISOString());
}

export async function disconnect() {
  await db.delete(s.settings).where(eq(s.settings.key, KEY_REFRESH));
  await db.delete(s.settings).where(eq(s.settings.key, KEY_ACCOUNT));
  await db.delete(s.settings).where(eq(s.settings.key, KEY_SINCE));
}

const BOOKING_WORDS = /(حجز|احجز|رحلة|رحله|مشوار|توصيل|استقبال|مطار|عمرة|عمره|زيارة|سيارة|سياره|حافلة|باص|كوستر|هايس|ستاريا|booking|book\b|reserve|transfer|airport|pickup|pick-up|ride|trip|umrah|coaster|hiace|staria)/i;
const QUESTION_WORDS = /(سعر|اسعار|أسعار|كم|استفسار|هل|عرض سعر|price|quote|how much|available|inquiry|\?|؟)/i;

export function classify(subject: string, preview: string): "booking" | "inquiry" | "other" {
  const text = `${subject} ${preview}`;
  if (BOOKING_WORDS.test(text)) return "booking";
  if (QUESTION_WORDS.test(text)) return "inquiry";
  return "other";
}

type GraphMessage = {
  id: string;
  subject?: string;
  bodyPreview?: string;
  receivedDateTime: string;
  from?: { emailAddress?: { name?: string; address?: string } };
};

/** Reads emails received since the last run. Returns how many new ones were saved. */
export async function syncOutlook(): Promise<{ saved: number; connected: boolean }> {
  if (!outlookConfigured()) return { saved: 0, connected: false };
  const st = await readSettings();
  const refresh = st[KEY_REFRESH];
  if (!refresh) return { saved: 0, connected: false };

  const tok = await tokenRequest({ grant_type: "refresh_token", refresh_token: refresh });
  // Microsoft may hand back a new refresh token: keep the newest one
  if (tok.refresh_token && tok.refresh_token !== refresh) await setSetting(KEY_REFRESH, tok.refresh_token);

  const since = st[KEY_SINCE] || new Date(Date.now() - 3600_000).toISOString();
  const url =
    `${GRAPH}/me/mailFolders/inbox/messages?$top=50&$orderby=receivedDateTime asc` +
    `&$select=id,subject,bodyPreview,receivedDateTime,from` +
    `&$filter=${encodeURIComponent(`receivedDateTime gt ${since}`)}`;
  const res = await fetch(url, { headers: { authorization: `Bearer ${tok.access_token}` } });
  if (!res.ok) throw new Error(`Outlook read failed (${res.status})`);
  const { value = [] } = (await res.json()) as { value?: GraphMessage[] };

  let saved = 0;
  let last = since;
  for (const m of value) {
    last = m.receivedDateTime > last ? m.receivedDateTime : last;
    const fromEmail = m.from?.emailAddress?.address?.trim() || "";
    if (!fromEmail) continue;
    const subject = (m.subject ?? "").slice(0, 300);
    const preview = (m.bodyPreview ?? "").replace(/\s+/g, " ").trim().slice(0, 600);
    const kind = classify(subject, preview);
    const [row] = await db
      .insert(s.inboundEmails)
      .values({
        messageId: m.id,
        fromName: (m.from?.emailAddress?.name ?? "").slice(0, 200),
        fromEmail: fromEmail.slice(0, 320),
        subject,
        preview,
        receivedAt: new Date(m.receivedDateTime),
        kind,
      })
      .onConflictDoNothing({ target: s.inboundEmails.messageId })
      .returning({ id: s.inboundEmails.id });
    if (!row) continue;
    saved++;
    if (kind === "booking") await alertStaff(st, fromEmail, subject, preview).catch(() => {});
  }
  if (last !== since) await setSetting(KEY_SINCE, last);
  return { saved, connected: true };
}

async function alertStaff(st: Record<string, string>, fromEmail: string, subject: string, preview: string) {
  const to = (st.notify_email || st.email || "").trim();
  if (!to) return;
  await notify({
    channel: "email",
    kind: "new_booking",
    recipient: to,
    recipientName: companyName(st, "ar"),
    subject: `طلب حجز وارد بالإيميل: ${subject || fromEmail}`,
    body: `🔔 وصل إيميل يبدو أنه طلب حجز\n\nمن: ${fromEmail}\nالموضوع: ${subject}\n\n${preview}\n\nافتح Outlook للرد.`,
  });
}
