"use client";

import { useRef, useState } from "react";

const MAX = 6;
const SIDE = 1600;

/** Shrinks a phone photo (often 3-8 MB) to about 1600 px on its long side before it is sent. Falls back to the original file. */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, SIDE / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size <= 1.5 * 1024 * 1024) return file;
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

type Saved = { n: number; url: string };

/** Package photos: the saved ones (tick to remove) and new ones picked from the device, up to 6 in all. The first is the cover. */
export function PackageImagesField({ saved }: { saved: Saved[] }) {
  const input = useRef<HTMLInputElement>(null);
  const [removed, setRemoved] = useState<number[]>([]);
  const [fresh, setFresh] = useState<{ file: File; url: string }[]>([]);
  const [note, setNote] = useState("");
  const kept = saved.filter((i) => !removed.includes(i.n));
  const room = MAX - kept.length - fresh.length;

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files ?? []).filter((f) => /^image\/(png|jpeg|webp)$/.test(f.type));
    const take = picked.slice(0, Math.max(0, room));
    setNote(picked.length < (e.target.files?.length ?? 0) ? "بعض الملفات تجاهلتها: المسموح PNG أو JPG أو WEBP." : picked.length > take.length ? `الحد الأقصى ${MAX} صور، أضفت ما يتسع.` : "");
    const shrunk = await Promise.all(take.map(shrink));
    const next = [...fresh, ...shrunk.map((file) => ({ file, url: URL.createObjectURL(file) }))];
    setFresh(next);
    sync(next);
  }
  // hand the (shrunk) files to the form: the input keeps exactly the files that are still listed
  function sync(list: { file: File }[]) {
    const dt = new DataTransfer();
    list.forEach((x) => dt.items.add(x.file));
    if (input.current) input.current.files = dt.files;
  }
  function drop(i: number) {
    const next = fresh.filter((_, j) => j !== i);
    URL.revokeObjectURL(fresh[i].url);
    setFresh(next);
    sync(next);
  }

  return (
    <div className="rounded-lg border border-line p-3 space-y-3 sm:col-span-2 lg:col-span-3" data-testid="package-images">
      <p className="text-sm font-medium">صور الباقة</p>
      <ul className="flex flex-wrap gap-3">
        {kept.map((i, idx) => (
          <li key={i.n} className="relative w-28">
            {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
            <img src={i.url} alt="" className="h-20 w-28 rounded-md object-cover bg-stone" />
            {idx === 0 && <span className="absolute top-1 start-1 rounded bg-black/70 text-white text-[10px] px-1.5">الغلاف</span>}
            <button type="button" onClick={() => setRemoved((r) => [...r, i.n])} className="mt-1 text-xs text-danger">
              حذف
            </button>
          </li>
        ))}
        {fresh.map((f, idx) => (
          <li key={f.url} className="relative w-28">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
            <img src={f.url} alt="" className="h-20 w-28 rounded-md object-cover bg-stone ring-2 ring-sign" />
            {kept.length === 0 && idx === 0 && <span className="absolute top-1 start-1 rounded bg-black/70 text-white text-[10px] px-1.5">الغلاف</span>}
            <button type="button" onClick={() => drop(idx)} className="mt-1 text-xs text-danger">
              إزالة
            </button>
          </li>
        ))}
      </ul>
      {removed.map((n) => (
        <input key={n} type="hidden" name="removeImages" value={n} />
      ))}
      <label className={`btn btn-ghost border border-line cursor-pointer inline-flex ${room <= 0 ? "opacity-50 pointer-events-none" : ""}`}>
        إضافة صور
        <input ref={input} type="file" name="images" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pick} />
      </label>
      <p className="text-xs text-muted">حتى {MAX} صور (PNG أو JPG أو WEBP). الصورة الأولى هي غلاف الباقة. الصور الكبيرة تُصغَّر تلقائيًا قبل الرفع.</p>
      {note && <p className="text-xs text-danger">{note}</p>}
    </div>
  );
}
