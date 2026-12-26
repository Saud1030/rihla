import type { Metadata } from "next";
import { getLocale } from "@/i18n/server";
import { legalText, PRIVACY } from "@/i18n/legal";
import { pageAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLocale();
  return { title: legalText(lang).privacy, alternates: pageAlternates(lang, "/privacy") };
}

export default async function PrivacyPage() {
  const lang = await getLocale();
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl md:text-4xl font-semibold">{legalText(lang).privacy}</h1>
      <div className="mt-8 space-y-8">
        {PRIVACY[lang].map(([h, lines]) => (
          <section key={h}>
            <h2 className="text-lg font-semibold">{h}</h2>
            <div className="mt-2 space-y-2 text-muted">
              {lines.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </article>
  );
}
