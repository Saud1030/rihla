import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { getLocale } from "@/i18n/server";
import { getDictionary, type Dictionary, type Locale } from "@/i18n/dictionaries";
import { getCities, getHomeBanners, getSettings, getVehicles } from "@/lib/catalog";
import { BannerSlider } from "@/components/site/banner-slider";
import { localLink } from "@/lib/ready-banners";
import { pickVideos, promoVideoVersions } from "@/lib/promo-video";
import { parseStats } from "@/lib/home-stats";
import { HomeStats } from "@/components/site/home-stats";
import { PromoVideoPlayer } from "@/components/site/promo-video-player";
import { getBrand, getHeroBackground, getHeroPreset } from "@/lib/brand";
import { TripSearch } from "@/components/site/trip-search";
import { HeroSlides } from "@/components/site/hero-slides";
import { formatNumber } from "@/lib/format";
import { PersonIcon, BagIcon, WhatsAppIcon, PhoneIcon } from "@/components/icons";
import { waLink } from "@/components/site/whatsapp-fab";
import { ScrollReveal } from "@/components/site/scroll-reveal";
import { ReviewsSection } from "@/components/site/reviews-section";
import { pageAlternates, jsonLd } from "@/lib/seo";
import { companyDetails } from "@/lib/company";
import { site } from "@/config/site";
import { featuredPackages } from "@/lib/packages";
import { packageView } from "@/lib/package-view";
import { packageImages } from "@/lib/package-images";
import { packageCities } from "@/lib/package-places";
import { PackageCard } from "@/components/site/package-card";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  return { alternates: pageAlternates(lang) };
}

/** Tells Google what the business is (name, logo, phone, address, the cities it serves) */
async function HomeJsonLd({ lang }: { lang: Locale }) {
  const c = await companyDetails(lang);
  const t = getDictionary(lang);
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: c.name,
    description: t.meta.description,
    url: `${site.url}/${lang}`,
    inLanguage: lang,
    ...(c.logoUrl ? { logo: `${site.url}${c.logoUrl}`, image: `${site.url}${c.logoUrl}` } : {}),
    ...(c.phone ? { telephone: c.phone } : {}),
    ...(c.email ? { email: c.email } : {}),
    ...(c.address ? { address: { "@type": "PostalAddress", streetAddress: c.address, addressCountry: "SA" } } : {}),
    areaServed: ["Jeddah", "Makkah", "Madinah"].map((name) => ({ "@type": "City", name })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}

export default async function HomePage() {
  const lang = await getLocale();
  const t = getDictionary(lang);

  return (
    <>
      {/* Hero, with an optional background image set in the admin panel */}
      <ScrollReveal />
      <Suspense fallback={null}>
        <HomeJsonLd lang={lang} />
      </Suspense>
      <section className="hero-enter relative isolate overflow-hidden bg-paper border-b border-line">
        <Suspense fallback={null}>
          <HeroBackground lang={lang} />
        </Suspense>
        {/* wide screens: the text on one side, the booking box as a tall panel on the left; phones: text, then the box */}
        <div
          className={`relative mx-auto max-w-7xl px-4 py-8 md:py-12 grid gap-6 md:items-center md:gap-10 ${lang === "ar" ? "md:grid-cols-[minmax(0,1fr)_23rem]" : "md:grid-cols-[23rem_minmax(0,1fr)]"}`}
        >
          <Suspense
            fallback={
              <div>
                <h1 className="text-3xl md:text-[2.6rem] leading-tight font-semibold max-w-[18ch]">{t.hero.title}</h1>
                <p className="mt-5 text-lg text-muted max-w-[52ch]">{t.hero.lead}</p>
              </div>
            }
          >
            <HeroText lang={lang} t={t} />
          </Suspense>

          <div className={`booking-box sign-reveal p-5 w-full max-w-[23rem] md:min-h-[38rem] mx-auto md:mx-0 ${lang === "ar" ? "" : "md:order-first"}`} data-testid="booking-box">
            <Suspense fallback={<SearchFormSkeleton />}>
              <TripSearch lang={lang} t={t} id="search" />
            </Suspense>
          </div>
        </div>
      </section>

      {/* The three promises, right under the booking box */}
      <section className="border-b border-line bg-paper">
        <dl className="mx-auto grid max-w-7xl px-4 sm:grid-cols-3">
          {t.home.trust.map((x) => (
            <div key={x.t} className="border-b border-line py-4 last:border-b-0 sm:border-b-0 sm:border-s sm:px-6 sm:py-6 sm:first:border-s-0 sm:first:ps-0">
              <dt className="font-semibold">{x.t}</dt>
              <dd className="text-[15px] text-muted">{x.d}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* The top packages (nothing shows while there are none) */}
      <Suspense fallback={null}>
        <FeaturedPackages lang={lang} t={t} />
      </Suspense>

      {/* The numbers strip (Admin -> Appearance) */}
      <Suspense fallback={null}>
        <Stats lang={lang} />
      </Suspense>

      {/* Promo video (Admin -> Appearance), when it's switched on and placed right under the hero */}
      <Suspense fallback={null}>
        <PromoVideo lang={lang} place="top" />
      </Suspense>

      {/* Banners added from the admin panel (nothing shows until there is one) */}
      <Suspense fallback={null}>
        <HomeBanners lang={lang} t={t} />
      </Suspense>

      <Suspense fallback={null}>
        <PromoVideo lang={lang} place="after-banners" />
      </Suspense>

      {/* Fleet by group size */}
      <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6" data-reveal>
          {t.home.fleetTitle}
        </h2>
        <Suspense fallback={<div className="h-44 rounded-xl bg-paper border border-line" />}>
          <FleetStrip lang={lang} t={t} />
        </Suspense>
      </section>

      {/* How it works: a real sequence, so it's numbered */}
      <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="text-2xl md:text-3xl font-semibold mb-6" data-reveal>
          {t.home.howTitle}
        </h2>
        <ol className="grid gap-px bg-line border border-line rounded-xl overflow-hidden sm:grid-cols-2 lg:grid-cols-4" data-reveal-items>
          {t.home.steps.map((s, i) => (
            <li key={s.t} className="bg-paper p-5">
              <span className="grid place-items-center size-8 rounded-md bg-sign text-white font-display font-semibold tabular">
                {formatNumber(i + 1, lang)}
              </span>
              <h3 className="mt-4 font-semibold text-[17px]">{s.t}</h3>
              <p className="mt-1 text-muted text-[15px]">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Customer ratings */}
      <Suspense fallback={null}>
        <ReviewsSection lang={lang} t={t} />
      </Suspense>

      {/* Contact */}
      <section className="mx-auto max-w-7xl px-4 pt-16" data-reveal>
        <Suspense fallback={null}>
          <ContactBand t={t} />
        </Suspense>
      </section>
    </>
  );
}

async function HeroText({ lang, t }: { lang: Locale; t: Dictionary }) {
  const { hero } = await getBrand();
  // set in Admin -> Appearance: the default text, the admin's own text, or none
  if (hero.mode === "hidden") return <h1 className="sr-only">{t.hero.title}</h1>;
  const title = hero.mode === "custom" ? hero.title[lang] || hero.title.ar : t.hero.title;
  const lead = hero.mode === "custom" ? hero.lead[lang] || (lang === "ar" ? "" : hero.lead.ar) : t.hero.lead;
  return (
    <div data-testid="hero-text">
      <h1 className="text-3xl md:text-[2.6rem] leading-tight font-semibold max-w-[18ch]">{title}</h1>
      {lead && <p className="mt-4 text-lg text-muted max-w-[52ch]">{lead}</p>}
    </div>
  );
}

function SearchFormSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2" aria-hidden="true">
      <div className="h-[72px] rounded-lg bg-white/10" />
      <div className="h-[72px] rounded-lg bg-white/10" />
      <div className="h-[46px] rounded-lg bg-amber/60 sm:col-span-2" />
    </div>
  );
}

async function FeaturedPackages({ lang, t }: { lang: Locale; t: Dictionary }) {
  const top = await featuredPackages(3);
  if (!top.length) return null;
  const [photos, cities] = await Promise.all([packageImages(top.map((x) => x.p.id)), getCities()]);
  const views = await Promise.all(top.map((x) => packageView(x.p, lang, (photos.get(x.p.id) ?? []).map((i) => i.url))));
  return (
    <section className="mx-auto max-w-7xl px-4 py-12" data-testid="featured-packages">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3" data-reveal>
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold">{t.packages.featured}</h2>
          <p className="mt-1 text-muted">{t.packages.lead}</p>
        </div>
        <Link href={`/${lang}/packages`} className="btn btn-ghost">
          {t.packages.all}
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" data-reveal-items>
        {views.map((p, i) => (
          <li key={p.id}>
            <PackageCard p={p} cities={packageCities(`${top[i].p.nameAr} ${top[i].p.nameEn}`, cities)} lang={lang} t={t} title="h3" badge={i === 0 && top[0].booked > 0 ? t.packages.topBooked : undefined} />
          </li>
        ))}
      </ul>
    </section>
  );
}

async function FleetStrip({ lang, t }: { lang: Locale; t: Dictionary }) {
  const vehicles = await getVehicles();
  // one representative per category, smallest first
  const seen = new Set<string>();
  const reps = vehicles.filter((v) => (seen.has(v.category) ? false : (seen.add(v.category), true)));
  return (
    <ul className="grid gap-3 grid-cols-2 md:grid-cols-5" data-reveal-items>
      {reps.map((v) => (
        <li key={v.id}>
          <Link
            href={`/${lang}/fleet`}
            className="lift block h-full bg-paper border border-line rounded-xl p-4 hover:border-sign"
          >
            <Image src={v.imageUrl ?? `/vehicles/${v.category}.svg`} alt="" width={240} height={100} className="w-full h-auto rtl:-scale-x-100" unoptimized />
            <p className="mt-3 font-semibold">{t.fleet.category[v.category]}</p>
            <p className="text-sm text-muted flex gap-3 tabular">
              <span className="inline-flex items-center gap-1">
                <PersonIcon className="size-4" />
                {formatNumber(v.passengers, lang)}
              </span>
              <span className="inline-flex items-center gap-1">
                <BagIcon className="size-4" />
                {formatNumber(v.bags, lang)}
              </span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function ContactBand({ t }: { t: Dictionary }) {
  const s = await getSettings();
  return (
    <div className="rounded-xl bg-sign-soft border border-sign/15 p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5">
      <div className="flex-1">
        <h2 className="text-xl md:text-2xl font-semibold">{t.home.contactTitle}</h2>
        <p className="text-muted mt-1">{t.home.contactLead}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        {s.whatsapp && (
          <a href={waLink(s.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <WhatsAppIcon className="size-5" />
            {t.home.whatsapp}
          </a>
        )}
        {s.phone && (
          <a href={`tel:${s.phone}`} className="btn btn-ghost">
            <PhoneIcon className="size-5" />
            {t.home.call}
          </a>
        )}
      </div>
    </div>
  );
}

async function Stats({ lang }: { lang: Locale }) {
  const st = await getSettings();
  if (st.home_stats_on !== "1") return null;
  const stats = parseStats(st.home_stats)
    .map((x) => ({ value: x.value, label: lang === "ar" ? x.ar || x.en : x.en || x.ar }))
    .filter((x) => x.label);
  if (!stats.length) return null;
  return <HomeStats stats={stats} lang={lang} />;
}

async function PromoVideo({ lang, place }: { lang: Locale; place: "top" | "after-banners" }) {
  const [st, have] = await Promise.all([getSettings(), promoVideoVersions()]);
  if (st.promo_video_show !== "1") return null;
  if ((st.promo_video_place === "top" ? "top" : "after-banners") !== place) return null;
  const { vertical, horizontal } = pickVideos(have, lang);
  if (!vertical || !horizontal) return null;
  const title = (lang === "ar" ? st.promo_video_title_ar || st.promo_video_title_en : st.promo_video_title_en || st.promo_video_title_ar)?.trim();
  const controls = st.promo_video_sound === "1";
  return (
    <section className="mx-auto max-w-7xl px-4 pt-10" data-reveal data-testid="promo-video">
      {title && <h2 className="text-2xl md:text-3xl font-semibold mb-5">{title}</h2>}
      <PromoVideoPlayer vertical={vertical} horizontal={horizontal} controls={controls} label={title || (lang === "ar" ? "فيديو تعريفي" : "Promo video")} />
    </section>
  );
}

async function HomeBanners({ lang, t }: { lang: Locale; t: Dictionary }) {
  const [banners, st] = await Promise.all([getHomeBanners(), getSettings()]);
  if (!banners.length) return null;
  const pick = (ar: string, en: string) => (lang === "ar" ? ar || en : en || ar);
  return (
    <div className="mx-auto max-w-7xl px-4 pt-10" data-reveal>
      <BannerSlider
        labels={t.home.banners}
        autoplay={st.banners_autoplay !== "0"}
        effect={st.banners_effect === "fade" ? "fade" : "slide"}
        seconds={Math.min(30, Math.max(3, Number(st.banners_seconds) || 6))}
        rtl={lang === "ar"}
        slides={banners.map((b) => ({
          id: b.id,
          src: `/api/banners/${b.id}?v=${b.updatedAt.getTime()}`,
          title: pick(b.titleAr, b.titleEn),
          text: pick(b.textAr, b.textEn),
          link: localLink(b.link, lang),
          external: /^https?:/.test(b.link),
          side: b.layout === "side",
          tone: b.tone === "light" ? "light" : "dark",
          cta: pick(b.ctaAr, b.ctaEn),
        }))}
      />
    </div>
  );
}

/** The photo behind the top section; a light veil keeps the headline readable */
async function HeroBackground({ lang }: { lang: Locale }) {
  const bg = await getHeroBackground();
  if (!bg) {
    // the ready-made one: Saudi landmarks at dusk (light) or at night (dark), following the site's theme
    if (!(await getHeroPreset())) return null;
    return (
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true" data-testid="hero-preset">
        {(["light", "dark"] as const).map((m) => (
          // eslint-disable-next-line @next/next/no-img-element -- a fixed file of the site, two sizes
          <img
            key={m}
            src={`/hero/skyline-${m}-1280.webp`}
            srcSet={`/hero/skyline-${m}-1280.webp 1280w, /hero/skyline-${m}-2560.webp 2560w`}
            sizes="100vw"
            alt=""
            fetchPriority="high"
            className={`hero-preset-${m} absolute inset-0 size-full object-cover object-[72%_bottom]`}
          />
        ))}
        {/* a soft glow of the page colour behind the headline, so it reads over the skyline */}
        <div
          className={`absolute inset-0 opacity-80 ${lang === "ar" ? "bg-[radial-gradient(ellipse_38%_32%_at_74%_52%,var(--color-paper)_0%,transparent_100%)]" : "bg-[radial-gradient(ellipse_40%_36%_at_56%_52%,var(--color-paper)_0%,transparent_100%)]"}`}
        />
      </div>
    );
  }
  // the photos exactly as uploaded: no veil, no zoom, full resolution and colours
  return (
    <div className="absolute inset-0 -z-10" aria-hidden="true" data-testid="hero-bg">
      <HeroSlides urls={bg.images.map((x) => x.url)} animate={bg.animate} seconds={bg.seconds} />
    </div>
  );
}
