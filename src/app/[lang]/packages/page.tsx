import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";
import { Suspense } from "react";
import { getLocale } from "@/i18n/server";
import { getDictionary, type Dictionary, type Locale } from "@/i18n/dictionaries";
import { activePackages } from "@/lib/packages";
import { packageView } from "@/lib/package-view";
import { packageImages } from "@/lib/package-images";
import { PackageCard } from "@/components/site/package-card";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  return { title: getDictionary(lang).packages.title, alternates: pageAlternates(lang, "/packages") };
}

export default async function PackagesPage() {
  const lang = await getLocale();
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl md:text-4xl font-semibold">{t.packages.title}</h1>
      <p className="mt-2 text-muted">{t.packages.lead}</p>
      <Suspense fallback={<div className="mt-8 h-96 rounded-xl bg-paper border border-line" />}>
        <List lang={lang} t={t} />
      </Suspense>
    </div>
  );
}

async function List({ lang, t }: { lang: Locale; t: Dictionary }) {
  const rows = await activePackages();
  if (!rows.length) return <p className="mt-8 text-muted">{t.packages.none}</p>;
  const photos = await packageImages(rows.map((p) => p.id));
  const views = await Promise.all(rows.map((p) => packageView(p, lang, (photos.get(p.id) ?? []).map((i) => i.url))));
  return (
    <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" data-testid="package-list" data-reveal-items>
      {views.map((p) => (
        <PackageCard key={p.id} p={p} lang={lang} t={t} />
      ))}
    </ul>
  );
}
