"use client";

import { useRef, useState, useTransition } from "react";
import { deleteBookings, type ActionState } from "@/app/admin/actions";

/**
 * Wraps the bookings table: tick bookings, press "delete", confirm once more. The checkboxes are the table's own
 * (name="ids"); the server decides which of them may really be deleted and says so.
 */
export function BookingsDelete({ children }: { children: React.ReactNode }) {
  const form = useRef<HTMLFormElement>(null);
  const [count, setCount] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<ActionState>({});
  const [pending, start] = useTransition();

  const boxes = () => Array.from(form.current?.querySelectorAll<HTMLInputElement>('input[name="ids"]:not(:disabled)') ?? []);
  const sync = () => {
    const n = boxes().filter((b) => b.checked).length;
    setCount(n);
    if (!n) setConfirming(false);
  };
  const setAll = (on: boolean) => {
    boxes().forEach((b) => (b.checked = on));
    sync();
  };
  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    start(async () => {
      setResult(await deleteBookings({}, data));
      setConfirming(false);
      setAll(false);
    });
  };

  return (
    <form ref={form} onSubmit={submit} onChange={sync} className="space-y-3">
      <div className="flex flex-wrap items-center gap-2" data-testid="bookings-delete-bar">
        <button type="button" className="btn btn-ghost border border-line !min-h-9 !py-1 text-sm" onClick={() => setAll(true)}>
          تحديد الكل
        </button>
        <button type="button" className="btn btn-ghost border border-line !min-h-9 !py-1 text-sm" onClick={() => setAll(false)} disabled={!count}>
          إلغاء التحديد
        </button>
        {!confirming && (
          <button type="button" className="btn !min-h-9 !py-1 text-sm !bg-danger !text-white disabled:opacity-40" disabled={!count || pending} onClick={() => setConfirming(true)}>
            حذف المحدد{count ? ` (${count})` : ""}
          </button>
        )}
        {count > 0 && <span className="text-sm text-muted tabular">المحدد: {count}</span>}
      </div>

      {confirming && (
        <div className="rounded-md border border-danger bg-danger-soft px-3 py-3 text-sm space-y-2" role="alertdialog" aria-live="assertive">
          <p className="text-danger font-medium">
            سيُحذف {count} حجز نهائيًا مع أقساطه وإيصالات التحويل وتقييمه، ولا يمكن التراجع.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending} className="btn !min-h-9 !py-1 text-sm !bg-danger !text-white">
              {pending ? "جارٍ الحذف…" : "نعم، احذف نهائيًا"}
            </button>
            <button type="button" disabled={pending} className="btn btn-ghost border border-line !min-h-9 !py-1 text-sm" onClick={() => setConfirming(false)}>
              تراجع
            </button>
          </div>
        </div>
      )}

      <p aria-live="polite" className="text-sm">
        {result.error && <span className="text-danger">{result.error}</span>}
        {result.ok && result.message && <span className="text-sign">{result.message}</span>}
      </p>

      {children}
    </form>
  );
}
