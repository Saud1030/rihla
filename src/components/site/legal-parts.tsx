import Link from "next/link";
import type { Locale } from "@/i18n/dictionaries";
import { legalText, RIGHTS } from "@/i18n/legal";
import { legalDetails, type LegalDetails } from "@/lib/legal";

/** The official details as label / value rows; a row without a value isn't shown */
export function officialRows(d: LegalDetails, lang: Locale): [string, string][] {
  const L = legalText(lang);
  return (
    [
      [L.tradeName, d.tradeName],
      [L.tourismLicense, d.license],
      [L.category, d.category],
      [L.transportLicense, d.transportLicense],
      [L.cr, d.crNumber],
      [L.vat, d.vatNumber],
      [L.address, d.address],
    ] as [string, string][]
  ).filter(([, v]) => v);
}

export async function OfficialDetails({ lang }: { lang: Locale }) {
  const d = await legalDetails(lang);
  const L = legalText(lang);
  return (
    <div data-testid="official-details">
      <h2 className="text-2xl md:text-3xl font-semibold">{L.official}</h2>
      <p className="mt-2 text-muted">{L.officialLead}</p>
      <dl className="mt-6 grid gap-x-10 border-t border-line sm:grid-cols-2">
        {officialRows(d, lang).map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-6 border-b border-line py-3.5">
            <dt className="shrink-0 text-muted">{k}</dt>
            <dd className="min-w-0 text-end font-semibold tabular break-words">
              <bdi>{v}</bdi>
            </dd>
          </div>
        ))}
        {d.authUrl && (
          <div className="flex items-baseline justify-between gap-6 border-b border-line py-3.5">
            <dt className="text-muted">{L.auth}</dt>
            <dd>
              <a href={d.authUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                {L.authOpen}
              </a>
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

/** The last lines of every page: legal links, then the company's trade name, licence and registration */
export async function FooterLegal({ lang }: { lang: Locale }) {
  const d = await legalDetails(lang);
  const L = legalText(lang);
  const rows = officialRows(d, lang).filter(([k]) => k !== L.address);
  return (
    <div className="border-t border-white/10" data-testid="footer-legal">
      <div className="mx-auto max-w-7xl px-4 py-5 text-[13px]">
        <nav aria-label={L.legalNav} className="flex flex-wrap gap-x-6 gap-y-2">
          {(
            [
              ["/terms", L.terms],
              ["/terms#cancellation", L.cancellation],
              ["/privacy", L.privacy],
              ["/complaints", L.complaints],
            ] as const
          ).map(([href, label]) => (
            <Link key={href} href={`/${lang}${href}`} className="text-white/85 hover:text-white hover:underline">
              {label}
            </Link>
          ))}
          {d.authUrl && (
            <a href={d.authUrl} target="_blank" rel="noopener noreferrer" className="text-white/85 hover:text-white hover:underline">
              {L.auth}
            </a>
          )}
        </nav>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-white/70">
          {rows.map(([k, v]) => (
            <li key={k}>
              {k}: <bdi className="tabular text-white/90">{v}</bdi>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function TravellerRights({ lang, className = "" }: { lang: Locale; className?: string }) {
  return (
    <ul className={`list-disc space-y-2 ps-5 text-muted marker:text-amber-deep ${className}`} data-testid="traveller-rights">
      {RIGHTS[lang].map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}
