import { gdriveDue } from "./gdrive";
import "server-only";
import { afterTripPayments } from "./packages";
import { and, eq, sql } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { readSettings, retryDue } from "./notify";
import { requestRating } from "./trip-messages";

/**
 * Runs every few minutes in the background (src/instrumentation.ts):
 *  - trips with a driver that ended a few hours ago are marked completed, and the customer is asked for a rating
 *    (in case nobody pressed "trip finished")
 *  - failed / waiting messages are retried
 */
export async function sweep() {
  const st = await readSettings();
  const hours = Number(st.auto_complete_hours ?? 3);
  if (hours > 0) {
    const due = await db
      .update(s.bookings)
      .set({ status: "completed", completedAt: new Date(), updatedAt: new Date() })
      .where(
        and(
          eq(s.bookings.status, "confirmed"),
          sql`${s.bookings.driverId} is not null`,
          sql`((${s.bookings.pickupDate} + ${s.bookings.pickupTime}::time) at time zone 'Asia/Riyadh')
              + make_interval(mins => coalesce(${s.bookings.durationMin}, 60)) + make_interval(hours => ${hours}) < now()`,
        ),
      )
      .returning({ id: s.bookings.id });
    for (const b of due) {
      await requestRating(b.id);
      await afterTripPayments(b.id);
    }
  }
  await retryDue();
  // the scheduled Google Drive report (its own errors are kept for the admin page)
  await gdriveDue().catch(() => {});
}

/**
 * On hosts without a long-running server (Vercel), the timer in instrumentation.ts doesn't keep
 * running, so busy pages call this after responding: at most once every 5 minutes per instance.
 */
export async function maybeSweep() {
  const g = globalThis as unknown as { __rihlaLastSweep?: number };
  if (Date.now() - (g.__rihlaLastSweep ?? 0) < 5 * 60_000) return;
  g.__rihlaLastSweep = Date.now();
  try {
    await sweep();
  } catch (e) {
    // a sleeping or just-resumed database drops the first connection: wait a moment and try once more
    if (!isTransientDbError(e)) return void console.error("sweep failed", e);
    await new Promise((r) => setTimeout(r, 2_000));
    await sweep().catch((e2) => console.error("sweep failed", e2));
  }
}

const TRANSIENT = ["CONNECT_TIMEOUT", "CONNECTION_CLOSED", "CONNECTION_ENDED", "ETIMEDOUT", "ECONNRESET"];
function isTransientDbError(e: unknown): boolean {
  for (let x: unknown = e, i = 0; x && i < 4; i++, x = (x as { cause?: unknown }).cause) {
    const code = (x as { code?: unknown }).code;
    if (typeof code === "string" && TRANSIENT.includes(code)) return true;
  }
  return false;
}
