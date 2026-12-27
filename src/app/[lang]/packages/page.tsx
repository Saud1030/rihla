import type { Metadata } from "next";
import { pageAlternates } from "@/lib/seo";
import Link from "next/link";
import { Suspense } from "react";
import { getLocale } from "@/i18n/server";
import { getDictionary, type Dictionary, type Locale } from "@/i18n/dictionaries";
import { getCities } from "@/lib/catalog";
import { activePackages } from "@/lib/packages";
import { packageView } from "@/lib/package-view";
import { packageImages } from "@/lib/package-images";
import { packageCities } from "@/lib/package-places";
import { formatSAR } from "@/lib/format";
import { FeaturedPackages } from "@/components/site/featured-packages";
import { HeroSlides } from "@/components/site/hero-slides";
import { PackageCard } from "@/components/site/package-card";
import { PackageBrowser, type FilterGroup } from "@/components/site/package-browser";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  return { title: getDictionary(lang).packages.title, alternates: pageAlternates(lang, "/packages") };
}

export default async function PackagesPage() {
  const lang = await getLocale();
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <nav aria-label={t.packages.path} className="mb-5 text-sm text-muted">
        <ol className="flex items-center gap-2">
          <li>
            <Link href={`/${lang}`} className="hover:text-ink hover:underline">
              {t.nav.home}
            </Link>
          </li>
          <li aria-hidden>{lang === "ar" ? "‹" : "›"}</li>
          <li aria-current="page">{t.packages.title}</li>
        </ol>
      </nav>
      <Suspense fallback={<div className="h-[34rem] rounded-3xl bg-paper" />}>
        <Content lang={lang} t={t} />
      </Suspense>
    </div>
  );
}

/** price steps with VAT, in halalas */
const STEPS = [150_000, 250_000];

async function Content({ lang, t }: { lang: Locale; t: Dictionary }) {
  const [rows, cities] = await Promise.all([activePackages(), getCities()]);
  const photos = rows.length ? await packageImages(rows.map((p) => p.id)) : new Map<number, { url: string }[]>();
  const list = await Promise.all(
    rows.map(async (r) => ({ v: await packageView(r, lang, (photos.get(r.id) ?? []).map((i) => i.url)), cities: packageCities(`${r.nameAr} ${r.nameEn}`, cities), car: r.vehicleId })),
  );
  // the first photo of each package, taking turns behind the title
  const covers = list.flatMap((x) => x.v.images.slice(0, 1));
  const T = t.packages;

  const cars = new Map(list.filter((x) => x.v.vehicle).map((x) => [String(x.car), x.v.vehicle!.name]));
  const level = (total: number) => String(STEPS.filter((s) => total > s).length);
  const [a, b] = STEPS.map((s) => formatSAR(s, lang));
  const levels = [T.under.replace("{a}", a), T.between.replace("{a}", a).replace("{b}", b), T.over.replace("{b}", b)];
  // a filter with fewer than two choices has nothing to choose
  const groups: FilterGroup[] = [
    { key: "city", title: T.destination, options: cities.filter((c) => list.some((x) => x.cities.includes(c.slug))).map((c) => ({ value: c.slug, label: lang === "ar" ? c.nameAr : c.nameEn })) },
    { key: "car", title: T.car, options: [...cars].map(([value, label]) => ({ value, label })) },
    { key: "price", title: T.price, options: levels.map((label, i) => ({ value: String(i), label })).filter((o) => list.some((x) => level(x.v.total) === o.value)) },
  ].filter((g) => g.options.length > 1);

  return (
    <>
      <header className="relative isolate overflow-hidden rounded-3xl bg-[#0a0908] text-white md:flex md:aspect-video md:flex-col md:justify-end" data-testid="packages-hero">
        {/* the photo is always whole: on phones the title sits under it, on wider screens over it */}
        <div className="relative aspect-video md:absolute md:inset-0 md:-z-10" aria-hidden="true">
          <HeroSlides urls={covers.length ? covers : ["/hero/skyline-dark-2560.webp"]} animate seconds={5} whole={covers.length > 0} />
        </div>
        <div className="absolute inset-0 -z-10 hidden bg-gradient-to-t from-black/85 via-black/20 to-transparent md:block" />
        <div className="p-5 pb-7 md:p-12">
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl md:text-6xl lg:text-7xl">{T.heroTitle}</h1>
          <p className="mt-2 font-semibold md:mt-4 md:text-xl">{T.lead}</p>
        </div>
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-2 bg-amber" />
      </header>
      {/* with only a few packages the list right below already shows them all */}
      <FeaturedPackages lang={lang} t={t} min={4} className="mt-12" />
      <div className="mt-12">
        {list.length ? (
          <PackageBrowser
            lang={lang}
            groups={groups}
            labels={{ options: T.options, clear: T.clear, hide: T.hideFilters, show: T.showFilters, search: T.search, all: T.any, more: T.more, less: T.less, none: T.noMatch, shown: T.shown, load: T.loadMore }}
            items={list.map((x) => ({
              id: x.v.id,
              tags: [...x.cities.map((c) => `city:${c}`), `car:${x.car}`, `price:${level(x.v.total)}`],
              card: <PackageCard p={x.v} cities={x.cities} lang={lang} t={t} />,
            }))}
          />
        ) : (
          <p className="text-muted">{T.none}</p>
        )}
      </div>
    </>
  );
}
