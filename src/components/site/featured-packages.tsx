import Link from "next/link";
import type { Dictionary, Locale } from "@/i18n/dictionaries";
import { getCities } from "@/lib/catalog";
import { featuredPackages } from "@/lib/packages";
import { packageView } from "@/lib/package-view";
import { packageImages } from "@/lib/package-images";
import { packageCities } from "@/lib/package-places";
import { PackageCard } from "./package-card";
import { CardRow } from "./swipe-row";

/** The top packages in a row that moves sideways; on the home page with a link to all of them. Nothing while there are fewer than `min`. */
export async function FeaturedPackages({ lang, t, min = 1, link = false, className }: { lang: Locale; t: Dictionary; min?: number; link?: boolean; className?: string }) {
  const top = await featuredPackages(6);
  if (top.length < min) return null;
  const [photos, cities] = await Promise.all([packageImages(top.map((x) => x.p.id)), getCities()]);
  const views = await Promise.all(top.map((x) => packageView(x.p, lang, (photos.get(x.p.id) ?? []).slice(0, 1).map((i) => i.url))));
  return (
    <section className={className} data-testid="featured-packages">
      <CardRow
        labels={t.home.banners}
        items={views.map((p, i) => ({
          id: p.id,
          card: <PackageCard p={p} cities={packageCities(`${top[i].p.nameAr} ${top[i].p.nameEn}`, cities)} lang={lang} t={t} title="h3" badge={i === 0 && top[0].booked > 0 ? t.packages.topBooked : undefined} />,
        }))}
      >
        <div className="me-auto">
          <h2 className="text-2xl md:text-3xl font-semibold">{t.packages.featured}</h2>
          {link && <p className="mt-1 text-muted">{t.packages.lead}</p>}
        </div>
        {link && (
          <Link href={`/${lang}/packages`} className="btn btn-ghost">
            {t.packages.all}
          </Link>
        )}
      </CardRow>
    </section>
  );
}
