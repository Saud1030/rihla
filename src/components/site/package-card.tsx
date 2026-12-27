import Link from "next/link";
import Image from "next/image";
import { Plus } from "lucide-react";
import type { Dictionary, Locale } from "@/i18n/dictionaries";
import type { packageView } from "@/lib/package-view";
import { skylineView } from "@/lib/package-places";
import { formatNumber, formatSAR } from "@/lib/format";

type View = Awaited<ReturnType<typeof packageView>>;

/** One package: a large picture, the car and seats, the name, the price, and a line that opens it. On the packages page and at home (there: h3). */
export function PackageCard({ p, cities, lang, t, title: Title = "h2", badge }: { p: View; cities: string[]; lang: Locale; t: Dictionary; title?: "h2" | "h3"; badge?: string }) {
  return (
    <article className="lift relative flex h-full flex-col overflow-hidden rounded-2xl bg-paper" data-package={p.id}>
      {/* the space around is on the outer box: Safari counts a margin into the picture's height */}
      <div className="p-2 pb-0">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-sign-soft">
          {p.images[0] ? (
            <Image src={p.images[0]} alt="" width={800} height={450} className="absolute inset-0 size-full object-contain" unoptimized />
          ) : (
            <>
              {/* no photo yet: the package's city from the skyline, with its car in front */}
              <div aria-hidden className="absolute inset-0" style={skylineView(cities)} />
              {p.vehicle && <Image src={p.vehicle.image} alt="" width={400} height={170} className="package-car absolute inset-x-0 bottom-[6%] mx-auto h-auto max-h-[52%] w-[62%] object-contain object-bottom rtl:-scale-x-100" unoptimized />}
            </>
          )}
          {badge && <p className="absolute start-3 top-3 rounded-full bg-amber px-3 py-0.5 text-sm font-semibold text-[#1c1917]">{badge}</p>}
        </div>
      </div>
      <div className="flex-1 px-5 pb-5 pt-4">
        <p className="text-sm text-muted">{[p.vehicle?.name, t.packages.upTo.replace("{n}", formatNumber(p.passengers, lang))].filter(Boolean).join(" | ")}</p>
        <Title className="mt-1.5 text-xl font-semibold">{p.name}</Title>
        <p className="mt-3">
          <span className="font-display text-2xl font-semibold tabular">{formatSAR(p.total, lang)}</span> <span className="text-xs text-muted">{t.packages.inclVat}</span>
        </p>
        <p className="mt-0.5 text-sm text-muted" data-testid="package-installments">
          {p.parts.length > 1 ? `${t.packages.installments.replace("{n}", formatNumber(p.parts.length, lang))} · ${t.packages.each.replace("{a}", formatSAR(p.parts[0], lang))}${p.due ? ` · ${p.due}` : ""}` : t.packages.oneShot}
        </p>
      </div>
      {/* the link covers the whole card */}
      <Link href={`/${lang}/packages/${p.id}`} aria-label={`${t.packages.view}: ${p.name}`} className="flex items-center justify-between border-t border-line px-5 py-3.5 font-semibold after:absolute after:inset-0">
        {t.packages.view}
        <Plus className="size-5 text-amber-deep" aria-hidden />
      </Link>
    </article>
  );
}
