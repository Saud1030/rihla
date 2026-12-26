/**
 * The company's official details (Admin -> Settings -> official details). Stored as plain rows in `settings`.
 * Shown on the site only when filled: a licence number is never made up or implied.
 */
export const LEGAL_KEYS = [
  "trade_name_ar",
  "trade_name_en",
  "tourism_license",
  "tourism_category",
  "transport_license",
  "ecommerce_auth_url",
  "complaint_reply_time_ar",
  "complaint_reply_time_en",
  "complaint_resolve_time_ar",
  "complaint_resolve_time_en",
] as const;
export type LegalKey = (typeof LEGAL_KEYS)[number];

/** The two licence categories of the Ministry of Tourism's Travel and Tourism Services Regulations (article 4) */
export const TOURISM_CATEGORIES = {
  general: { ar: "خدمات سفر وسياحة عام", en: "General Travel and Tourism Services" },
  agency: { ar: "وكالة سفر وسياحة", en: "Travel and Tourism Agency" },
} as const;
export type TourismCategory = keyof typeof TOURISM_CATEGORIES;
export const isTourismCategory = (v: unknown): v is TourismCategory => typeof v === "string" && Object.hasOwn(TOURISM_CATEGORIES, v);

/** Arabic digits to Latin, no spaces: how licence numbers are stored */
export const cleanLicense = (v: string) => v.replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\s/g, "");

/** Checks the form; returns the rows to save or an Arabic error */
export function readLegal(get: (k: LegalKey) => string): { error: string } | { rows: Record<LegalKey, string> } {
  const rows = Object.fromEntries(LEGAL_KEYS.map((k) => [k, get(k).trim().slice(0, 300)])) as Record<LegalKey, string>;
  for (const k of ["tourism_license", "transport_license"] as const) {
    rows[k] = cleanLicense(rows[k]);
    if (rows[k] && !/^[0-9A-Za-z/-]{3,40}$/.test(rows[k])) return { error: "رقم الترخيص أرقام وحروف إنجليزية فقط، كما هو مكتوب في الترخيص." };
  }
  if (rows.tourism_category && !isTourismCategory(rows.tourism_category)) return { error: "اختر فئة الترخيص من القائمة." };
  if (rows.tourism_license && !rows.tourism_category) return { error: "اختر فئة ترخيص السياحة: اللائحة تطلب إظهار الرقم والفئة معًا." };
  if (rows.ecommerce_auth_url && !/^https:\/\/[^\s<>"']+$/.test(rows.ecommerce_auth_url)) return { error: "رابط شهادة التوثيق يبدأ بـ https://" };
  return { rows };
}
