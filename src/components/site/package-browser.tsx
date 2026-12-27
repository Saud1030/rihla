"use client";

import { useState } from "react";
import { ChevronUp, Search, SlidersHorizontal } from "lucide-react";

export type BrowserItem = { id: number; tags: string[]; card: React.ReactNode };
export type FilterGroup = { key: string; title: string; options: { value: string; label: string }[] };
export type BrowserLabels = { options: string; clear: string; hide: string; show: string; search: string; all: string; more: string; less: string; none: string; shown: string; load: string };

const STEP = 9;
const SHORT = 5;

/** The packages with filter panels beside them: within a panel any choice fits, across panels all must fit */
export function PackageBrowser({ items, groups, labels: L, lang }: { items: BrowserItem[]; groups: FilterGroup[]; labels: BrowserLabels; lang: "ar" | "en" }) {
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  // null until the button is pressed: open on wide screens, closed on phones
  const [open, setOpen] = useState<boolean | null>(null);
  const [limit, setLimit] = useState(STEP);
  const num = (n: number) => n.toLocaleString(lang === "ar" ? "ar-SA" : "en-US");

  const found = items.filter((it) => groups.every((g) => !picked[g.key]?.length || picked[g.key].some((v) => it.tags.includes(`${g.key}:${v}`))));
  const shown = found.slice(0, limit);
  const choose = (key: string, values: string[]) => {
    setPicked((p) => ({ ...p, [key]: values }));
    setLimit(STEP);
  };
  const panel = open === null ? "hidden lg:block" : open ? "block" : "hidden";
  const wide = open === false;

  return (
    <div data-testid="package-browser">
      <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className={`${panel} w-full lg:w-72`}>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{L.options}</h2>
            <button type="button" onClick={() => setPicked({})} className="min-h-10 font-semibold text-amber-deep hover:underline">
              {L.clear}
            </button>
          </div>
        </div>
        {groups.length > 0 && (
          <button type="button" onClick={(e) => setOpen(open ?? e.currentTarget.ownerDocument.defaultView!.matchMedia("(min-width: 64rem)").matches ? false : true)} className="btn btn-primary" data-testid="toggle-filters">
            <SlidersHorizontal className="size-5" aria-hidden />
            <span className={open === null ? "hidden lg:inline" : open ? "" : "hidden"}>{L.hide}</span>
            <span className={open === null ? "lg:hidden" : open ? "hidden" : ""}>{L.show}</span>
          </button>
        )}
      </div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        {groups.length > 0 && (
          <div className={`${panel} w-full shrink-0 space-y-5 lg:w-72`} data-testid="package-filters">
            {groups.map((g) => (
              <Panel key={g.key} g={g} chosen={picked[g.key] ?? []} onChange={(v) => choose(g.key, v)} labels={L} />
            ))}
          </div>
        )}
        <div className="min-w-0 flex-1">
          {found.length ? (
            <ul className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${wide ? "lg:grid-cols-3" : "xl:grid-cols-3"}`} data-testid="package-list">
              {shown.map((it) => (
                <li key={it.id}>{it.card}</li>
              ))}
            </ul>
          ) : (
            <p className="rounded-2xl bg-paper p-8 text-center text-muted">{L.none}</p>
          )}
          <p className="mt-8 text-center text-muted" role="status" data-testid="package-count">
            {L.shown.replace("{a}", num(shown.length)).replace("{b}", num(found.length))}
          </p>
          {found.length > limit && (
            <p className="mt-4 text-center">
              <button type="button" onClick={() => setLimit(limit + STEP)} className="btn btn-ghost">
                {L.load}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Panel({ g, chosen, onChange, labels: L }: { g: FilterGroup; chosen: string[]; onChange: (v: string[]) => void; labels: BrowserLabels }) {
  const [open, setOpen] = useState(true);
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const match = g.options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));
  const list = all || q ? match : match.slice(0, SHORT);
  const row = "flex min-h-12 cursor-pointer items-center gap-3 border-b border-line last:border-b-0";
  return (
    <fieldset className="rounded-2xl bg-paper p-4">
      <legend className="sr-only">{g.title}</legend>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between py-1 font-semibold">
        {g.title}
        <ChevronUp className={`size-6 transition-transform ${open ? "" : "rotate-180"}`} aria-hidden />
      </button>
      {open && (
        <div className="mt-3">
          {g.options.length > SHORT && (
            <label className="relative mb-1 block">
              <span className="sr-only">
                {L.search}: {g.title}
              </span>
              <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={L.search} className="field !ps-9" />
            </label>
          )}
          {!q && (
            <label className={row}>
              <input type="checkbox" checked={!chosen.length} onChange={() => onChange([])} className="size-4 accent-sign" />
              {L.all}
            </label>
          )}
          {list.map((o) => (
            <label key={o.value} className={row}>
              <input type="checkbox" checked={chosen.includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...chosen, o.value] : chosen.filter((x) => x !== o.value))} className="size-4 accent-sign" />
              {o.label}
            </label>
          ))}
          {!q && g.options.length > SHORT && (
            <button type="button" onClick={() => setAll(!all)} className="mt-2 min-h-10 font-semibold text-amber-deep hover:underline">
              {all ? L.less : L.more}
            </button>
          )}
        </div>
      )}
    </fieldset>
  );
}
