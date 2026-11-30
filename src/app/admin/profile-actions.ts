"use server";

import { revalidatePath } from "next/cache";
import { and, like, notInArray } from "drizzle-orm";
import { db, schema as s } from "@/db";
import { requireSection } from "@/lib/auth";
import { invalidateCatalogCache } from "@/lib/catalog";
import { detectFile, IMAGE_TYPES, MB } from "@/lib/files";
import { parseProfile } from "@/lib/profile";
import type { ActionState } from "./actions";

const CAR_MAX = 2 * MB;
const LOGO_MAX = MB;

/** The company profile site (/profile): texts, contact, cars, services and partner logos, saved in one go */
export async function saveProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireSection("appearance");
  const json = String(formData.get("config") ?? "");
  if (!json) return { error: "لم يصل المحتوى. حدّث الصفحة وحاول مرة أخرى." };
  if (json.length > 300_000) return { error: "المحتوى كبير جدًا." };
  const cfg = parseProfile(json);
  if (!cfg.cars.length) return { error: "أضف سيارة واحدة على الأقل." };

  // the pictures picked in this save: img_car_<id>, img_partner_<id>
  const slots = [
    ...cfg.cars.map((x) => ({ kind: "car" as const, item: x, max: CAR_MAX })),
    ...cfg.partners.map((x) => ({ kind: "partner" as const, item: x, max: LOGO_MAX })),
  ];
  const uploads: { key: string; mime: string; data: Buffer }[] = [];
  const version = Date.now().toString(36);
  for (const slot of slots) {
    const file = formData.get(`img_${slot.kind}_${slot.item.id}`);
    if (!(file instanceof File) || file.size === 0) continue;
    if (file.size > slot.max) return { error: `الصورة «${file.name}» أكبر من ${slot.max / MB} ميجابايت. صغّرها ثم حاول مرة أخرى.` };
    const data = Buffer.from(await file.arrayBuffer());
    const kind = detectFile(data, IMAGE_TYPES);
    if (!kind) return { error: `الملف «${file.name}» ليس صورة PNG أو JPG أو WEBP.` };
    uploads.push({ key: `profile:${slot.kind}:${slot.item.id}`, mime: kind.mime, data });
    slot.item.img = version;
  }
  // a picture the admin did not replace keeps its stored file; one with no version has none
  const kept = slots.filter((x) => x.item.img).map((x) => `profile:${x.kind}:${x.item.id}`);

  await db.transaction(async (tx) => {
    for (const u of uploads) {
      await tx
        .insert(s.assets)
        .values({ key: u.key, mime: u.mime, data: u.data, updatedAt: new Date() })
        .onConflictDoUpdate({ target: s.assets.key, set: { mime: u.mime, data: u.data, updatedAt: new Date() } });
    }
    // pictures of removed items, or pictures reset to the built-in one
    await tx.delete(s.assets).where(kept.length ? and(like(s.assets.key, "profile:%"), notInArray(s.assets.key, kept)) : like(s.assets.key, "profile:%"));
    const value = JSON.stringify(cfg);
    await tx.insert(s.settings).values({ key: "profile_content", value }).onConflictDoUpdate({ target: s.settings.key, set: { value } });
  });
  invalidateCatalogCache();
  revalidatePath("/admin/profile");
  return { ok: true, message: "تم الحفظ. افتح /profile لترى التغيير." };
}
