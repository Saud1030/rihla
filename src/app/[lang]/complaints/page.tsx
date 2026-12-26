import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale } from "@/i18n/server";
import { getDictionary, type Locale } from "@/i18n/dictionaries";
import { legalText } from "@/i18n/legal";
import { formatNumber } from "@/lib/format";
import { legalDetails } from "@/lib/legal";
import { pageAlternates } from "@/lib/seo";
import { ContactForm } from "@/components/site/contact-form";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  return { title: legalText(lang).complaints, alternates: pageAlternates(lang, "/complaints") };
}

export default async function ComplaintsPage() {
  const lang = await getLocale();
  const L = legalText(lang);
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-semibold">{L.complaints}</h1>
      <p className="mt-2 max-w-[60ch] text-muted">{L.complaintsLead}</p>
      <Suspense fallback={<div className="mt-8 h-72 rounded-xl border border-line bg-paper" />}>
        <Content lang={lang} />
      </Suspense>
    </div>
  );
}

async function Content({ lang }: { lang: Locale }) {
  const d = await legalDetails(lang);
  const L = legalText(lang);
  const t = getDictionary(lang).contact;
  const channels = [
    d.phone && [L.phone, d.phone, `tel:${d.phone}`],
    d.whatsapp && [L.whatsapp, `+${d.whatsapp}`, `https://wa.me/${d.whatsapp}`],
    d.email && [L.email, d.email, `mailto:${d.email}`],
  ].filter(Boolean) as [string, string, string][];
  const times = [
    [L.replyTime, d.replyTime],
    [L.resolveTime, d.resolveTime],
  ].filter(([, v]) => v);
  // the tourism centre handles licensed tourism companies, so it shows once the licence number is filled in
  const authorities = [d.license && [L.tourismCentre, "930"], [L.commerceCentre, "1900"]].filter(Boolean) as [string, string][];
  return (
    <div className="mt-10 grid items-start gap-10 md:grid-cols-[1fr_1.1fr]">
      <div className="space-y-10">
        <section>
          <h2 className="text-xl font-semibold">{L.channels}</h2>
          <dl className="mt-3 border-t border-line">
            {channels.map(([k, v, href]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="min-w-0 break-words font-semibold">
                  <a href={href} dir="ltr" className="tabular underline-offset-4 hover:underline">
                    {v}
                  </a>
                </dd>
              </div>
            ))}
            {times.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-3">
                <dt className="text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="text-xl font-semibold">{L.steps}</h2>
          <ol className="mt-4 space-y-4">
            {L.stepList.map((x, i) => (
              <li key={x} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-md bg-sign text-sm font-semibold text-white">{formatNumber(i + 1, lang)}</span>
                <span className="text-muted">{x}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-muted">{L.rate}</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold">{L.escalate}</h2>
          <p className="mt-1 text-muted">{L.escalateLead}</p>
          <dl className="mt-3 border-t border-line">
            {authorities.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-line py-3">
                <dt>{k}</dt>
                <dd>
                  <a href={`tel:${v}`} className="tabular font-semibold underline-offset-4 hover:underline">
                    {v}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      {d.whatsapp && (
        <section className="rounded-xl border border-line bg-paper p-5 md:p-6">
          <h2 className="mb-4 text-xl font-semibold">{t.formTitle}</h2>
          <ContactForm whatsapp={d.whatsapp} labels={{ name: t.name, ref: t.ref, message: t.message, send: t.send, hint: t.hint, empty: t.empty }} />
        </section>
      )}
    </div>
  );
}
