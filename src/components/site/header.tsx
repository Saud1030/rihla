import Link from "next/link";
import { Suspense } from "react";
import type { Dictionary, Locale } from "@/i18n/dictionaries";
import { legalText } from "@/i18n/legal";
import type { Brand } from "@/lib/brand";
import { LangSwitch } from "./lang-switch";
import { CurrencySwitch } from "./currency-switch";
import { MobileMenu, SiteNav, ThemeButton, type NavLink } from "./site-nav";

export function Logo({ lang, brand }: { lang: Locale; brand: Brand }) {
  return (
    <Link href={`/${lang}`} className="flex items-center gap-3 shrink-0 min-w-0">
      {brand.logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded logo, any size/format incl. SVG
        <img src={brand.logoUrl} alt="" className="h-10 w-auto max-w-28 sm:max-w-40 object-contain" />
      ) : (
        <span aria-hidden="true" className="sign grid place-items-center h-9 sm:h-10 px-2.5 sm:px-3.5 font-display font-semibold text-[15px] leading-none">
          {brand.mark[lang]}
        </span>
      )}
      <span className="sr-only sm:not-sr-only font-display font-semibold text-ink truncate">{brand.name[lang]}</span>
    </Link>
  );
}

export function SiteHeader({ lang, t, brand, packages = false }: { lang: Locale; t: Dictionary; brand: Brand; packages?: boolean }) {
  const L = legalText(lang);
  const links: NavLink[] = [
    { href: `/${lang}`, label: t.nav.home, exact: true },
    { href: `/${lang}/routes`, label: t.nav.routes },
    { href: `/${lang}/fleet`, label: t.nav.fleet },
    { href: `/${lang}/booking`, label: t.nav.myBooking },
    { href: `/${lang}/contact`, label: t.nav.contact },
    { href: "/profile", label: L.about, plain: true },
  ];
  const themeLabels = lang === "ar" ? { dark: "الوضع الداكن", light: "الوضع الفاتح" } : { dark: "Dark mode", light: "Light mode" };
  const currencyLabel = lang === "ar" ? "تبديل العملة" : "Switch currency";
  const cta = "btn !min-h-10 !py-1.5 !px-3 sm:!px-5 text-[14px] sm:text-[15px] whitespace-nowrap";
  return (
    <header className="site-header relative border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-4">
        <Logo lang={lang} brand={brand} />
        <div className="hidden min-w-0 flex-1 justify-center self-stretch xl:flex">
          <SiteNav links={links} />
        </div>
        <div className="ms-auto flex min-w-0 items-center gap-1.5 xl:ms-0 sm:gap-2">
          <div className="hidden items-center xl:flex">
            <ThemeButton labels={themeLabels} />
            <CurrencySwitch arLabel={currencyLabel} enLabel={currencyLabel} />
          </div>
          <Suspense fallback={<span className="px-3 py-2 text-[15px] text-muted">{t.nav.switchLang}</span>}>
            <LangSwitch lang={lang} label={t.nav.switchLang} short={lang === "ar" ? "EN" : "ع"} />
          </Suspense>
          <Link href={`/${lang}#search`} className={`btn-primary ${cta}`}>
            {t.nav.book}
          </Link>
          {/* right after "Book now", so customers see the packages straight away */}
          {packages && (
            <Link href={`/${lang}/packages`} className={`btn-amber ${cta}`} data-testid="packages-link">
              {t.packages.nav}
            </Link>
          )}
          <MobileMenu links={[...links, { href: `/${lang}/complaints`, label: L.complaints }]} labels={{ menu: L.menu, close: L.close }}>
            <ThemeButton labels={themeLabels} />
            <CurrencySwitch arLabel={currencyLabel} enLabel={currencyLabel} />
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
