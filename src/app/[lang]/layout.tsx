import type { Metadata } from "next";
import { favicons } from "@/lib/favicons";
import { activePackages } from "@/lib/packages";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CarLoader } from "@/components/site/car-loader";
import { ThemeKeeper } from "@/components/site/theme-keeper";
import { RouteLoader } from "@/components/site/route-loader";
import { SITE_THEME_SCRIPT } from "@/lib/site-theme-script";
import "../globals.css";
import { dir, getDictionary, isLocale, locales, type Locale } from "@/i18n/dictionaries";
import { site } from "@/config/site";
import { getBrand } from "@/lib/brand";
import { getUsdRate } from "@/lib/catalog";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { legalText } from "@/i18n/legal";
import { NoticeBar } from "@/components/site/notice-bar";
import { ChatLauncher } from "@/components/site/chat-launcher";
import { CurrencyProvider } from "@/components/site/currency-context";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  const brand = await getBrand();
  return {
    metadataBase: new URL(site.url),
    title: { default: `${brand.name[lang]} | ${t.meta.title}`, template: `%s | ${brand.name[lang]}` },
    description: t.meta.description,
    alternates: { languages: { ar: "/ar", en: "/en" } },
    openGraph: { siteName: brand.name[lang], locale: lang === "ar" ? "ar_SA" : "en_US", type: "website", ...(brand.logoUrl ? { images: [brand.logoUrl] } : {}) },
    // the company logo as the tab icon (and the home-screen icon on phones)
    icons: favicons(brand.logoUrl),
  };
}

/**
 * Header, footer and theme depend on settings edited in the admin panel, so the
 * whole page renders at request time. Settings are cached in memory, so this is fast.
 */
async function BrandShell({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  await connection();
  const [brand, t] = [await getBrand(), getDictionary(lang)];
  const usdRate = await getUsdRate();
  return (
    <CurrencyProvider usdRate={usdRate}>
      <style>{brand.css}</style>
      {/* printing a voucher or an invoice prints the page content only */}
      <a href="#content" className="skip-link print:hidden">
        {legalText(lang).skip}
      </a>
      {/* the whole top block stays in place while the page scrolls */}
      <div className="site-top print:hidden" data-testid="site-top">
        <NoticeBar lang={lang} />
        <SiteHeader lang={lang} t={t} brand={brand} packages={(await activePackages()).length > 0} />
      </div>
      <main id="content" className="flex-1">{children}</main>
      <div className="contents print:hidden">
        <SiteFooter lang={lang} t={t} brand={brand} />
        <ChatLauncher lang={lang} t={t} />
        <Suspense fallback={null}>
          <RouteLoader label={lang === "ar" ? "جارٍ التحميل…" : "Loading…"} />
        </Suspense>
      </div>
    </CurrencyProvider>
  );
}

export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang} dir={dir(lang)} suppressHydrationWarning>
      <head>
        {/* dark or light before the page paints */}
        <script dangerouslySetInnerHTML={{ __html: SITE_THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh flex flex-col">
        <ThemeKeeper lang={lang} />
        <Suspense
          fallback={
            <div className="min-h-dvh grid place-items-center" aria-busy="true">
              <CarLoader map="first" label={lang === "ar" ? "لحظات ونكون جاهزين…" : "One moment…"} />
            </div>
          }
        >
          <BrandShell lang={lang}>{children}</BrandShell>
        </Suspense>
      </body>
    </html>
  );
}
