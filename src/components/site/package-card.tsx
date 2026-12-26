import Link from "next/link";
import Image from "next/image";
import type { Dictionary, Locale } from "@/i18n/dictionaries";
import type { packageView } from "@/lib/package-view";
import { formatNumber, formatSAR } from "@/lib/format";
import { CheckIcon } from "@/components/icons";

type View = Awaited<ReturnType<typeof packageView>>;

/** One package, on the packages page and among the featured ones on the home page (there: h3, fewer lines) */
export function PackageCard({ p, lang, t, title: Title = "h2", maxLines, badge }: { p: View; lang: Locale; t: Dictionary; title?: "h2" | "h3"; maxLines?: number; badge?: string }) {
  return (
    <li className="lift bg-paper border border-line rounded-2xl p-6 flex flex-col" data-package={p.id}>
      {p.images[0] && <Image src={p.images[0]} alt={p.name} width={640} height={400} className="-mx-6 -mt-6 mb-4 w-[calc(100%+3rem)] max-w-none aspect-[16/10] object-cover rounded-t-2xl" unoptimized />}
      {!p.images[0] && p.vehicle && <Image src={p.vehicle.image} alt="" width={240} height={100} className="w-full max-w-52 h-auto mx-auto rtl:-scale-x-100" unoptimized />}
      {badge && <p className="mt-3 self-start rounded-full bg-amber px-3 py-0.5 text-sm font-semibold text-ink">{badge}</p>}
      <Title className="mt-3 text-xl font-semibold">{p.name}</Title>
      <p className="mt-1 text-sm text-muted">
        {[p.vehicle?.name, t.packages.upTo.replace("{n}", formatNumber(p.passengers, lang))].filter(Boolean).join(" · ")}
      </p>
      {p.lines.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-[15px]">
          {(maxLines ? p.lines.slice(0, maxLines) : p.lines).map((l) => (
            <li key={l} className="flex gap-2">
              <CheckIcon className="size-4 mt-1 text-sign shrink-0" />
              {l}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
        <p className="font-display text-3xl font-semibold tabular">{formatSAR(p.total, lang)}</p>
        <p className="text-xs text-muted">{t.packages.inclVat}</p>
        <p className="mt-2 inline-block rounded-full bg-sign-soft px-3 py-1 text-sm text-sign font-medium" data-testid="package-installments">
          {p.parts.length > 1 ? `${t.packages.installments.replace("{n}", formatNumber(p.parts.length, lang))} · ${t.packages.each.replace("{a}", formatSAR(p.parts[0], lang))}${p.due ? ` · ${p.due}` : ""}` : t.packages.oneShot}
        </p>
        <Link href={`/${lang}/packages/${p.id}`} className="btn btn-primary w-full mt-4">
          {t.packages.book}
        </Link>
      </div>
    </li>
  );
}
