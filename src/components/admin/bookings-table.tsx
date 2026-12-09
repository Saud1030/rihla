import Link from "next/link";
import { durationText } from "@/lib/policy";
import { getDictionary } from "@/i18n/dictionaries";
import { bookingNo, formatDate, formatSAR, formatTime } from "@/lib/format";
import type { TableBooking } from "@/lib/admin-data";
import { StatusBadge } from "@/components/site/booking-summary";
import { deleteBlockReason } from "@/lib/booking-delete";

const t = getDictionary("ar");

const Phone = ({ n }: { n?: string | null }) =>
  n ? (
    <a href={`tel:${n}`} dir="ltr" className="hover:text-sign tabular" style={{ unicodeBidi: "isolate" }}>
      {n}
    </a>
  ) : (
    <span className="text-muted">—</span>
  );

/** Bookings, one piece of information per column */
export type AmountsView = "both" | "net" | "gross";

export function BookingsTable({ rows, empty = "لا توجد حجوزات.", amounts = "both", selectable = false }: { rows: TableBooking[]; empty?: string; amounts?: AmountsView; /** a checkbox per row, to delete bookings (inside <BookingsDelete>) */ selectable?: boolean }) {
  const net = amounts !== "gross";
  const gross = amounts !== "net";
  if (!rows.length) return <p className="p-8 text-center text-muted">{empty}</p>;
  const th = "text-start font-medium px-3 py-3 whitespace-nowrap";
  const td = "px-3 py-3 align-top";
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" data-testid="bookings-table">
        <thead className="text-muted text-start">
          <tr className="border-b border-line">
            {selectable && <th className={th} aria-label="تحديد" />}
            <th className={th}>رقم الحجز</th>
            <th className={th}>التاريخ</th>
            <th className={th}>الوقت</th>
            <th className={th}>من</th>
            <th className={th}>إلى</th>
            <th className={th}>السيارة</th>
            <th className={th}>العميل</th>
            <th className={th}>جوال العميل</th>
            <th className={th}>السائق</th>
            <th className={th}>جوال السائق</th>
            {net && <th className={th}>قبل الضريبة</th>}
            {gross && <th className={th}>بعد الضريبة</th>}
            <th className={th}>أجرة السائق</th>
            <th className={th}>الحالة</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((b) => (
            <tr key={b.id} className="hover:bg-stone/60">
              {selectable && (
                <td className={td}>
                  {(() => {
                    const why = deleteBlockReason(b);
                    return <input type="checkbox" name="ids" value={b.id} disabled={!!why} title={why ?? undefined} aria-label={`تحديد ${bookingNo(b.number)}`} className="size-4 accent-[var(--color-danger,#b42318)] disabled:opacity-30" />;
                  })()}
                </td>
              )}
              <td className={td}>
                <Link href={`/admin/bookings/${b.ref}`} className="font-display font-semibold text-sign hover:underline whitespace-nowrap" dir="ltr">
                  {bookingNo(b.number)}
                </Link>
              </td>
              <td className={`${td} whitespace-nowrap`}>{formatDate(b.pickupDate, "ar", { weekday: false })}</td>
              <td className={`${td} whitespace-nowrap`}>{formatTime(b.pickupTime, "ar")}</td>
              <td className={`${td} min-w-36`}>{b.fromName}</td>
              <td className={`${td} min-w-36`}>{b.toName ?? (b.hours ? `مع سائق · ${durationText(b.hours)}` : "—")}</td>
              <td className={`${td} whitespace-nowrap`}>{b.vehicleName}</td>
              <td className={`${td} whitespace-nowrap`}>{b.customerName}</td>
              <td className={`${td} whitespace-nowrap`}>
                <Phone n={b.customerPhone} />
              </td>
              <td className={`${td} whitespace-nowrap`}>{b.driverName ?? <span className="text-muted">لم يُحدَّد</span>}</td>
              <td className={`${td} whitespace-nowrap`}>
                <Phone n={b.driverPhone} />
              </td>
              {net && (
                <td className={`${td} whitespace-nowrap tabular`} data-col="subtotal">
                  {formatSAR(b.subtotal, "ar")}
                </td>
              )}
              {gross && (
                <td className={`${td} whitespace-nowrap tabular font-medium`} data-col="amount">
                  {formatSAR(b.amount, "ar")}
                </td>
              )}
              <td className={`${td} whitespace-nowrap tabular`} data-col="driver-fare">
                {b.driverFare != null ? formatSAR(b.driverFare, "ar") : <span className="text-muted">—</span>}
              </td>
              <td className={td}>
                <StatusBadge status={b.status} t={t} />
                {b.status === "pending_payment" && b.paymentMethod === "bank_transfer" && (
                  <span className="block text-xs text-amber-deep mt-1 whitespace-nowrap">تحويل بنكي{b.hasReceipt ? " · إيصال مرفوع" : ""}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
