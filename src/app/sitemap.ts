import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { site } from "@/config/site";
import { locales } from "@/i18n/dictionaries";
import { getCatalog } from "@/lib/catalog";
import { activePackages } from "@/lib/packages";

const PAGES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/routes", priority: 0.9 },
  { path: "/fleet", priority: 0.8 },
  { path: "/hourly", priority: 0.8 },
  { path: "/contact", priority: 0.6 },
  { path: "/complaints", priority: 0.4 },
  { path: "/terms", priority: 0.3 },
  { path: "/privacy", priority: 0.3 },
];

/** Every public page in Arabic and English, each pointing at its twin. If the database can't be reached, the fixed pages are still listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // read the catalog when asked (not frozen at build time), so new routes appear without a redeploy
  await connection();
  const pages = [...PAGES];
  try {
    if ((await activePackages()).length > 0) pages.push({ path: "/packages", priority: 0.8 });
    for (const r of await getCatalog()) pages.push({ path: `/routes/${r.slug}`, priority: 0.7 });
  } catch (e) {
    console.error("sitemap: could not read the catalog", e);
  }
  return pages.flatMap(({ path, priority }) =>
    locales.map((lang) => ({
      url: `${site.url}/${lang}${path}`,
      priority,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${site.url}/${l}${path}`])) },
    })),
  );
}
