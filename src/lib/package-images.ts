import "server-only";
import { and, inArray, like } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { detectFile, IMAGE_TYPES, MB } from "./files";

/** photos per package (the first one is the cover on the packages page) */
export const MAX_PACKAGE_IMAGES = 6;
export const PACKAGE_IMAGE_MAX = 2 * MB;

export type PackageImage = { n: number; url: string };

const keyOf = (id: number, n: number) => `package:${id}:${n}`;

/** The photos of the given packages (all packages when no ids), in order. Reads only the keys, not the image bytes. */
export async function packageImages(ids?: number[]): Promise<Map<number, PackageImage[]>> {
  const rows = await db
    .select({ key: s.assets.key, updatedAt: s.assets.updatedAt })
    .from(s.assets)
    .where(ids?.length ? inArray(s.assets.key, ids.flatMap((id) => Array.from({ length: MAX_PACKAGE_IMAGES }, (_, i) => keyOf(id, i + 1)))) : like(s.assets.key, "package:%"));
  const out = new Map<number, PackageImage[]>();
  for (const r of rows) {
    const m = /^package:(\d+):(\d+)$/.exec(r.key);
    if (!m) continue;
    const [id, n] = [Number(m[1]), Number(m[2])];
    const list = out.get(id) ?? [];
    list.push({ n, url: `/api/packages/${id}/image/${n}?v=${r.updatedAt.getTime()}` });
    out.set(id, list);
  }
  for (const list of out.values()) list.sort((a, b) => a.n - b.n);
  return out;
}

type Checked = { error: string } | { add: { mime: string; data: Buffer }[]; remove: number[] };

/** Checks the uploaded files and the removals before anything is saved. `current` = the slots in use now. */
export async function readPackageImages(formData: FormData, current: number[]): Promise<Checked> {
  const remove = formData
    .getAll("removeImages")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && current.includes(n));
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  const add: { mime: string; data: Buffer }[] = [];
  for (const f of files) {
    if (f.size > PACKAGE_IMAGE_MAX) return { error: "حجم إحدى الصور أكبر من ٢ ميجابايت. صغّرها ثم حاول مرة أخرى." };
    const buf = Buffer.from(await f.arrayBuffer());
    const kind = detectFile(buf, IMAGE_TYPES);
    if (!kind) return { error: "الصور يجب أن تكون PNG أو JPG أو WEBP." };
    add.push({ mime: kind.mime, data: buf });
  }
  if (current.length - remove.length + add.length > MAX_PACKAGE_IMAGES) return { error: `الحد الأقصى ${MAX_PACKAGE_IMAGES.toLocaleString("ar-SA")} صور للباقة الواحدة.` };
  return { add, remove };
}

/** Saves the checked changes: removes the chosen photos, puts each new one in a free slot */
export async function savePackageImages(id: number, current: number[], c: { add: { mime: string; data: Buffer }[]; remove: number[] }) {
  if (c.remove.length) await db.delete(s.assets).where(inArray(s.assets.key, c.remove.map((n) => keyOf(id, n))));
  const used = new Set(current.filter((n) => !c.remove.includes(n)));
  for (const img of c.add) {
    let n = 1;
    while (used.has(n)) n++;
    used.add(n);
    await db
      .insert(s.assets)
      .values({ key: keyOf(id, n), ...img })
      .onConflictDoUpdate({ target: s.assets.key, set: { ...img, updatedAt: new Date() } });
  }
}

export async function deletePackageImages(id: number) {
  await db.delete(s.assets).where(and(like(s.assets.key, `package:${id}:%`)));
}

