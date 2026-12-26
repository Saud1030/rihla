import type { Locale } from "@/i18n/dictionaries";
import { getBrand } from "./brand";
import { getSettings } from "./catalog";
import { isTourismCategory, TOURISM_CATEGORIES } from "./legal-keys";

/** The official details shown in the header, the footer, the legal pages and on every document. Empty string = not filled in, so not shown. */
export async function legalDetails(lang: Locale) {
  const [st, brand] = await Promise.all([getSettings(), getBrand()]);
  const v = (k: string) => (st[k] ?? "").trim();
  const either = (k: string) => (lang === "ar" ? v(`${k}_ar`) || v(`${k}_en`) : v(`${k}_en`) || v(`${k}_ar`));
  const license = v("tourism_license");
  const cat = v("tourism_category");
  return {
    tradeName: either("trade_name") || brand.name[lang],
    license,
    category: license && isTourismCategory(cat) ? TOURISM_CATEGORIES[cat][lang] : "",
    transportLicense: v("transport_license"),
    authUrl: v("ecommerce_auth_url"),
    crNumber: v("cr_number"),
    vatNumber: v("vat_number"),
    address: either("address"),
    phone: v("phone"),
    email: v("email"),
    whatsapp: v("whatsapp").replace(/\D/g, ""),
    replyTime: either("complaint_reply_time"),
    resolveTime: either("complaint_resolve_time"),
  };
}
export type LegalDetails = Awaited<ReturnType<typeof legalDetails>>;
