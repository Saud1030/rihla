"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { ActionState } from "@/app/admin/actions";
import { MorphButton } from "@/components/morph-button";
import {
  carImgUrl,
  ICON_LABELS,
  ICONS,
  MAX_CARS,
  MAX_PARTNERS,
  MAX_SERVICES,
  newProfileId,
  partnerImgUrl,
  type Pair,
  type ProfileCar,
  type ProfileContent,
  type ProfileIcon,
  type ProfilePartner,
  type ProfileService,
} from "@/lib/profile";

const move = <T,>(list: T[], i: number, d: number) => {
  const j = i + d;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

function PairInputs({ label, value, onChange, max = 150, multiline = false }: { label: string; value: Pair; onChange: (v: Pair) => void; max?: number; multiline?: boolean }) {
  const El = multiline ? "textarea" : "input";
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <label className="block text-sm">
        <span className="block mb-1 font-medium">{label} (عربي)</span>
        <El value={value[0]} maxLength={max} onChange={(e) => onChange([e.target.value, value[1]])} className="field" {...(multiline ? { rows: 3 } : {})} />
      </label>
      <label className="block text-sm">
        <span className="block mb-1 font-medium">{label} (إنجليزي)</span>
        <El value={value[1]} maxLength={max} dir="ltr" onChange={(e) => onChange([value[0], e.target.value])} className="field text-start" {...(multiline ? { rows: 3 } : {})} />
      </label>
    </div>
  );
}

function Text({ label, value, onChange, max = 100, ltr = false, hint }: { label: string; value: string; onChange: (v: string) => void; max?: number; ltr?: boolean; hint?: string }) {
  return (
    <label className="block text-sm">
      <span className="block mb-1 font-medium">{label}</span>
      <input value={value} maxLength={max} dir={ltr ? "ltr" : undefined} onChange={(e) => onChange(e.target.value)} className={`field ${ltr ? "text-start" : ""}`} />
      {hint && <span className="block text-xs text-muted mt-1">{hint}</span>}
    </label>
  );
}

function SmallBtn({ children, onClick, label, danger }: { children: React.ReactNode; onClick: () => void; label: string; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={`btn btn-ghost border border-line !min-h-8 !py-0.5 !px-2.5 text-sm ${danger ? "text-danger" : ""}`}>
      {children}
    </button>
  );
}

/** a picture slot: shows the stored picture or the one just picked; the file input is named so the server action finds it */
function ImageSlot({ name, src, wide, onPick, onReset, resetLabel }: { name: string; src: string; wide?: boolean; onPick: (url: string | null) => void; onReset?: (e: React.MouseEvent<HTMLButtonElement>) => void; resetLabel?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className={`grid place-items-center ${wide ? "h-20 w-36" : "h-14 w-28"} rounded-md border border-dashed border-line bg-stone/60 overflow-hidden`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {src ? <img src={src} alt="" className="max-h-full max-w-full object-contain p-1" /> : <span className="text-[11px] text-muted">بدون صورة</span>}
      </div>
      <input
        type="file"
        name={name}
        accept="image/png,image/jpeg,image/webp"
        data-testid={name}
        onChange={(e) => {
          const f = e.target.files?.[0];
          onPick(f ? URL.createObjectURL(f) : null);
        }}
        className="text-sm max-w-56 file:me-2 file:rounded-md file:border-0 file:bg-sign file:px-2.5 file:py-1.5 file:text-white"
      />
      {onReset && (
        <button type="button" className="text-sm text-danger hover:underline" onClick={(e) => onReset(e)}>
          {resetLabel ?? "إزالة الصورة"}
        </button>
      )}
    </div>
  );
}

export function ProfileEditor({ initial, action }: { initial: ProfileContent; action: (s: ActionState, f: FormData) => Promise<ActionState> }) {
  const [cfg, setCfg] = useState(initial);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();

  // after a save the page reloads the stored version (with the pictures' versions): take it in
  const initialJson = JSON.stringify(initial);
  const [seen, setSeen] = useState(initialJson);
  if (seen !== initialJson) {
    setSeen(initialJson);
    setCfg(JSON.parse(initialJson));
  }
  const [seenState, setSeenState] = useState(state);
  if (seenState !== state) {
    setSeenState(state);
    if (state.ok) setPreviews({});
  }
  useEffect(() => {
    if (!state.ok) return;
    formRef.current?.querySelectorAll<HTMLInputElement>("input[type=file]").forEach((i) => (i.value = ""));
    router.refresh();
  }, [state, router]);

  const pick = (key: string) => (url: string | null) =>
    setPreviews((p) => {
      const next = { ...p };
      if (url) next[key] = url;
      else delete next[key];
      return next;
    });
  const clearInput = (e: React.MouseEvent<HTMLButtonElement>) => {
    const input = e.currentTarget.parentElement?.querySelector<HTMLInputElement>("input[type=file]");
    if (input) input.value = "";
  };

  const setCar = (i: number, c: Partial<ProfileCar>) => setCfg((x) => ({ ...x, cars: x.cars.map((t, k) => (k === i ? { ...t, ...c } : t)) }));
  const setSvc = (i: number, c: Partial<ProfileService>) => setCfg((x) => ({ ...x, services: x.services.map((t, k) => (k === i ? { ...t, ...c } : t)) }));
  const setPartner = (i: number, c: Partial<ProfilePartner>) => setCfg((x) => ({ ...x, partners: x.partners.map((t, k) => (k === i ? { ...t, ...c } : t)) }));

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("config", JSON.stringify(cfg));
    startTransition(() => formAction(data));
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-8" data-testid="profile-editor">
      <p className="text-sm text-muted">
        هذا هو الموقع التعريفي الذي يظهر على{" "}
        <a href="/profile" target="_blank" rel="noopener" className="text-sign underline">
          /profile
        </a>
        . عدّل ما تريد ثم اضغط «حفظ» في الأسفل.
      </p>

      {/* contact */}
      <fieldset className="rounded-xl border border-line p-4 space-y-3">
        <legend className="px-2 font-semibold">التواصل</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Text label="رقم الواتساب" ltr value={cfg.contact.whatsapp} max={20} hint="بالصيغة الدولية بدون + ولا أصفار، مثال: 966557002715. يفعّل زر واتساب في المؤتمرات والفعاليات." onChange={(v) => setCfg({ ...cfg, contact: { ...cfg.contact, whatsapp: v } })} />
          <Text label="الجوال" ltr value={cfg.contact.phone} max={30} onChange={(v) => setCfg({ ...cfg, contact: { ...cfg.contact, phone: v } })} />
          <Text label="جوال آخر (اختياري)" ltr value={cfg.contact.phone2} max={30} onChange={(v) => setCfg({ ...cfg, contact: { ...cfg.contact, phone2: v } })} />
          <Text label="البريد الإلكتروني" ltr value={cfg.contact.email} max={100} onChange={(v) => setCfg({ ...cfg, contact: { ...cfg.contact, email: v } })} />
          <Text label="العنوان (اختياري)" value={cfg.contact.address} max={200} onChange={(v) => setCfg({ ...cfg, contact: { ...cfg.contact, address: v } })} />
        </div>
      </fieldset>

      {/* numbers + events */}
      <fieldset className="rounded-xl border border-line p-4 space-y-3">
        <legend className="px-2 font-semibold">الأرقام وقسم المؤتمرات والفعاليات</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <Text label="عدد السيارات" ltr value={cfg.stats.cars} max={12} hint="مثال: +150" onChange={(v) => setCfg({ ...cfg, stats: { ...cfg.stats, cars: v } })} />
          <Text label="عدد الحافلات" ltr value={cfg.stats.buses} max={12} hint="مثال: +50" onChange={(v) => setCfg({ ...cfg, stats: { ...cfg.stats, buses: v } })} />
        </div>
        <PairInputs label="عنوان قسم المؤتمرات" value={cfg.events.title} max={120} onChange={(v) => setCfg({ ...cfg, events: { ...cfg.events, title: v } })} />
        <PairInputs label="وصف القسم" value={cfg.events.text} max={600} multiline onChange={(v) => setCfg({ ...cfg, events: { ...cfg.events, text: v } })} />
      </fieldset>

      {/* cars */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">الأسطول ({cfg.cars.length})</h3>
          <button
            type="button"
            disabled={cfg.cars.length >= MAX_CARS}
            className="btn btn-ghost border border-line !min-h-9 !py-1"
            onClick={() =>
              setCfg({
                ...cfg,
                cars: [...cfg.cars, { id: newProfileId(), name: "", tag: ["", ""], seats: "", bags: ["", ""], type: ["", ""], desc: ["", ""], feats: [], on: true, img: "", base: "" }],
              })
            }
          >
            + إضافة سيارة
          </button>
        </div>
        {cfg.cars.map((c, i) => {
          const key = `car:${c.id}`;
          return (
            <fieldset key={c.id} className="rounded-xl border border-line p-4 space-y-4" data-testid="profile-car">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{c.name || "سيارة جديدة"}</span>
                <label className="flex items-center gap-1.5 text-sm ms-2">
                  <input type="checkbox" checked={c.on} onChange={(e) => setCar(i, { on: e.target.checked })} className="size-4 accent-sign" />
                  تظهر في الموقع
                </label>
                <span className="ms-auto flex gap-1.5">
                  <SmallBtn label="تقديم" onClick={() => setCfg({ ...cfg, cars: move(cfg.cars, i, -1) })}>↑</SmallBtn>
                  <SmallBtn label="تأخير" onClick={() => setCfg({ ...cfg, cars: move(cfg.cars, i, 1) })}>↓</SmallBtn>
                  <SmallBtn label="حذف السيارة" danger onClick={() => confirm("حذف هذه السيارة من الموقع التعريفي؟") && setCfg({ ...cfg, cars: cfg.cars.filter((_, k) => k !== i) })}>حذف</SmallBtn>
                </span>
              </div>
              <ImageSlot
                wide
                name={`img_car_${c.id}`}
                src={previews[key] ?? carImgUrl(c)}
                onPick={pick(key)}
                onReset={c.img || previews[key] ? (e) => { clearInput(e); pick(key)(null); setCar(i, { img: "" }); } : undefined}
                resetLabel={c.base ? "العودة للصورة الأصلية" : "إزالة الصورة"}
              />
              <p className="text-xs text-muted">الأفضل صورة سيارة بخلفية شفافة (PNG أو WEBP) بحجم أقل من ٢ ميجابايت. السيارة بدون صورة لا تظهر في الموقع.</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Text label="الاسم" ltr value={c.name} max={80} onChange={(v) => setCar(i, { name: v })} />
                <Text label="عدد الركاب" ltr value={c.seats} max={20} hint="مثال: 3–4" onChange={(v) => setCar(i, { seats: v })} />
              </div>
              <PairInputs label="الفئة (مثل: سيدان تنفيذية)" value={c.tag} max={60} onChange={(v) => setCar(i, { tag: v })} />
              <PairInputs label="الأمتعة" value={c.bags} max={40} onChange={(v) => setCar(i, { bags: v })} />
              <PairInputs label="مناسبة لـ" value={c.type} max={60} onChange={(v) => setCar(i, { type: v })} />
              <PairInputs label="الوصف" value={c.desc} max={400} multiline onChange={(v) => setCar(i, { desc: v })} />
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="block mb-1 font-medium">المزايا (عربي) — ميزة في كل سطر</span>
                  <textarea rows={4} className="field" value={c.feats.map((f) => f[0]).join("\n")} onChange={(e) => setCar(i, { feats: linesToFeats(e.target.value, c.feats.map((f) => f[1]).join("\n")) })} />
                </label>
                <label className="block text-sm">
                  <span className="block mb-1 font-medium">المزايا (إنجليزي) — بنفس الترتيب</span>
                  <textarea rows={4} dir="ltr" className="field text-start" value={c.feats.map((f) => f[1]).join("\n")} onChange={(e) => setCar(i, { feats: linesToFeats(c.feats.map((f) => f[0]).join("\n"), e.target.value) })} />
                </label>
              </div>
            </fieldset>
          );
        })}
      </div>

      {/* services */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">الخدمات ({cfg.services.length})</h3>
          <button
            type="button"
            disabled={cfg.services.length >= MAX_SERVICES}
            className="btn btn-ghost border border-line !min-h-9 !py-1"
            onClick={() => setCfg({ ...cfg, services: [...cfg.services, { id: newProfileId(), icon: "star", title: ["", ""], text: ["", ""] }] })}
          >
            + إضافة خدمة
          </button>
        </div>
        {cfg.services.map((sv, i) => (
          <fieldset key={sv.id} className="rounded-xl border border-line p-4 space-y-3" data-testid="profile-service">
            <div className="flex flex-wrap items-center gap-2">
              <select value={sv.icon} onChange={(e) => setSvc(i, { icon: e.target.value as ProfileIcon })} className="field !w-auto !min-h-9 !py-1 text-sm" aria-label="الأيقونة">
                {ICONS.map((k) => (
                  <option key={k} value={k}>
                    {ICON_LABELS[k]}
                  </option>
                ))}
              </select>
              <span className="ms-auto flex gap-1.5">
                <SmallBtn label="تقديم" onClick={() => setCfg({ ...cfg, services: move(cfg.services, i, -1) })}>↑</SmallBtn>
                <SmallBtn label="تأخير" onClick={() => setCfg({ ...cfg, services: move(cfg.services, i, 1) })}>↓</SmallBtn>
                <SmallBtn label="حذف" danger onClick={() => setCfg({ ...cfg, services: cfg.services.filter((_, k) => k !== i) })}>حذف</SmallBtn>
              </span>
            </div>
            <PairInputs label="اسم الخدمة" value={sv.title} max={80} onChange={(v) => setSvc(i, { title: v })} />
            <PairInputs label="الوصف" value={sv.text} max={240} multiline onChange={(v) => setSvc(i, { text: v })} />
          </fieldset>
        ))}
      </div>

      {/* partners */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">الشركاء ({cfg.partners.length})</h3>
          <button
            type="button"
            disabled={cfg.partners.length >= MAX_PARTNERS}
            className="btn btn-ghost border border-line !min-h-9 !py-1"
            onClick={() => setCfg({ ...cfg, partners: [...cfg.partners, { id: newProfileId(), name: "", img: "", base: "" }] })}
          >
            + إضافة شريك
          </button>
        </div>
        <p className="text-xs text-muted">شعار الشريك بخلفية شفافة وبلون فاتح (أبيض مثلاً) لأن خلفية الموقع داكنة. الشريك بدون شعار لا يظهر في الموقع.</p>
        <ol className="space-y-3">
          {cfg.partners.map((p, i) => {
            const key = `partner:${p.id}`;
            return (
              <li key={p.id} className="rounded-xl border border-line p-3 space-y-3" data-testid="profile-partner">
                <div className="flex flex-wrap items-center gap-3">
                  <ImageSlot
                    name={`img_partner_${p.id}`}
                    src={previews[key] ?? partnerImgUrl(p)}
                    onPick={pick(key)}
                    onReset={p.img || previews[key] ? (e) => { clearInput(e); pick(key)(null); setPartner(i, { img: "" }); } : undefined}
                    resetLabel={p.base ? "العودة للشعار الأصلي" : "إزالة الشعار"}
                  />
                  <span className="ms-auto flex gap-1.5">
                    <SmallBtn label="تقديم" onClick={() => setCfg({ ...cfg, partners: move(cfg.partners, i, -1) })}>↑</SmallBtn>
                    <SmallBtn label="تأخير" onClick={() => setCfg({ ...cfg, partners: move(cfg.partners, i, 1) })}>↓</SmallBtn>
                    <SmallBtn label="حذف الشريك" danger onClick={() => setCfg({ ...cfg, partners: cfg.partners.filter((_, k) => k !== i) })}>حذف</SmallBtn>
                  </span>
                </div>
                <Text label="اسم الشريك (للقارئات الصوتية، اختياري)" value={p.name} max={80} onChange={(v) => setPartner(i, { name: v })} />
              </li>
            );
          })}
        </ol>
      </div>

      <div className="flex flex-wrap items-center gap-3 sticky bottom-0 bg-paper/95 backdrop-blur py-3 border-t border-line">
        <MorphButton type="submit" busy={pending} disabled={pending} label="حفظ" busyLabel="جارٍ الحفظ…" variant="default" className="btn btn-primary" />
        <p aria-live="polite" className="text-sm">
          {state.error && <span className="text-danger">{state.error}</span>}
          {state.ok && state.message && <span className="text-sign">{state.message}</span>}
        </p>
      </div>
    </form>
  );
}

function linesToFeats(ar: string, en: string): Pair[] {
  const a = ar.split("\n");
  const e = en.split("\n");
  const n = Math.min(8, Math.max(a.length, e.length));
  return Array.from({ length: n }, (_, i) => [a[i] ?? "", e[i] ?? ""] as Pair);
}
