import type { Locale } from "@/i18n/dictionaries";

/** Canonical address of a public page plus its Arabic / English twins (for Google's hreflang). `path` is "" for the home page. */
export function pageAlternates(lang: Locale, path = "") {
  return {
    canonical: `/${lang}${path}`,
    languages: { ar: `/ar${path}`, en: `/en${path}`, "x-default": `/ar${path}` },
  };
}

/** JSON-LD as a safe string for a <script>: "<" is escaped so the data can never close the tag */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
