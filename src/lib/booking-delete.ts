/**
 * Which bookings the admin may delete for good. Deleting also removes the booking's installments, uploaded
 * transfer receipts and rating (they belong to it); payments stay in the audit log, detached from the booking.
 * Anything that carries money or a tax record is refused: cancel it first, handle the refund, and keep the record.
 */
export type DeletableBooking = {
  status: "pending_payment" | "paid" | "confirmed" | "completed" | "cancelled";
  refundStatus: "none" | "pending_approval" | "requested" | "manual" | "failed";
  receiptNo: number | null;
  invoiceNo: number | null;
  einvoiceId: string | null;
};

/** Statuses and refund states that may be deleted. The server action repeats this in its WHERE clause. */
export const DELETABLE_STATUSES = ["pending_payment", "cancelled"] as const;
export const BLOCKING_REFUND_STATUSES = ["pending_approval", "requested", "failed"] as const;

/** null = may be deleted; otherwise why not (Arabic, shown to the admin) */
export function deleteBlockReason(b: DeletableBooking): string | null {
  if (b.status === "paid" || b.status === "confirmed") return "الحجز مدفوع أو مؤكَّد. ألغِه أولًا (وأرجع المبلغ إن لزم).";
  if (b.status === "completed") return "رحلة مكتملة، تبقى في السجل.";
  if ((BLOCKING_REFUND_STATUSES as readonly string[]).includes(b.refundStatus)) return "فيه استرداد معلّق لم يُعالَج.";
  if (b.receiptNo != null || b.invoiceNo != null || b.einvoiceId) return "صدر له سند أو فاتورة ضريبية، فيبقى في السجل المالي.";
  return null;
}
