import { getBrand } from "./brand";
import { getSettings } from "./catalog";
import { legalDetails } from "./legal";
import { legalText } from "@/i18n/legal";
import type { Locale } from "@/i18n/dictionaries";

/** The company's details printed on vouchers and invoices (Admin -> Settings and Appearance) */
export async function companyDetails(lang: Locale) {
  const [st, brand, legal] = await Promise.all([getSettings(), getBrand(), legalDetails(lang)]);
  return {
    name: legal.tradeName,
    logoUrl: brand.logoUrl,
    /** tourism licence number and category: the regulations want both on every document (article 17) */
    license: legal.license ? `${legalText(lang).tourismLicense}: ${legal.license} | ${legal.category}` : "",
    vatNumber: (st.vat_number ?? "").trim(),
    crNumber: (st.cr_number ?? "").trim(),
    address: (st[`address_${lang}`] ?? "").trim(),
    phone: (st.phone ?? "").trim(),
    email: (st.email ?? "").trim(),
  };
}
