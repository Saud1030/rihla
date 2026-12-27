"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Labels = { prev: string; next: string };

/** The browser's own sideways scrolling (a finger, a trackpad), with the item nearest the start edge as the current one */
function useSwipe(count: number) {
  const box = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState({ i: 0, start: true, end: count < 2 });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => {
      const items = [...el.children] as HTMLElement[];
      // right-to-left pages count the scroll below zero
      const x = Math.abs(el.scrollLeft);
      const step = items.length > 1 ? Math.abs(items[1].offsetLeft - items[0].offsetLeft) : el.clientWidth;
      const next = { i: Math.min(items.length - 1, Math.round(x / Math.max(1, step))), start: x < 4, end: x + el.clientWidth > el.scrollWidth - 4 };
      setAt((o) => (o.i === next.i && o.start === next.start && o.end === next.end ? o : next));
    };
    const ro = new ResizeObserver(read);
    ro.observe(el);
    el.addEventListener("scroll", read, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", read);
    };
  }, [count]);

  const go = (n: number) => {
    const el = box.current;
    const [first, item] = [el?.children[0], el?.children[n]] as (HTMLElement | undefined)[];
    if (!el || !first || !item) return;
    el.scrollTo({ left: item.offsetLeft - first.offsetLeft, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return { box, at, go };
}

const track = "flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const round = "grid size-11 place-items-center rounded-full transition-opacity disabled:opacity-30";

/** A package's photos: swipe or use the arrows; a small photo brings its large one, on the same page */
export function PhotoSwiper({ photos, name, labels: L }: { photos: string[]; name: string; labels: Labels }) {
  const { box, at, go } = useSwipe(photos.length);
  const many = photos.length > 1;
  return (
    <div className="space-y-2" data-testid="package-gallery">
      <div className="relative overflow-hidden rounded-xl border border-line bg-sign-soft">
        <ul ref={box} className={track} data-testid="photo-track">
          {photos.map((src, n) => (
            <li key={src} className="relative aspect-video w-full shrink-0 snap-start snap-always">
              {/* eslint-disable-next-line @next/next/no-img-element -- served from our own API route */}
              <img src={src} alt={n ? `${name} ${n + 1}` : name} draggable={false} fetchPriority={n ? "low" : "high"} className="absolute inset-0 size-full object-contain" />
            </li>
          ))}
        </ul>
        {many && (
          <>
            <button type="button" onClick={() => go(at.i - 1)} disabled={at.i === 0} aria-label={L.prev} className={`${round} absolute start-2 top-1/2 -translate-y-1/2 bg-black/50 text-white`}>
              <ChevronLeft className="size-6 rtl:-scale-x-100" aria-hidden />
            </button>
            <button type="button" onClick={() => go(at.i + 1)} disabled={at.i === photos.length - 1} aria-label={L.next} className={`${round} absolute end-2 top-1/2 -translate-y-1/2 bg-black/50 text-white`}>
              <ChevronRight className="size-6 rtl:-scale-x-100" aria-hidden />
            </button>
          </>
        )}
      </div>
      {many && (
        <ul className="grid grid-cols-6 gap-2" data-testid="photo-thumbs">
          {photos.map((src, n) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => go(n)}
                aria-label={`${name} ${n + 1}`}
                aria-current={n === at.i}
                className={`relative block aspect-video w-full overflow-hidden rounded-lg border-2 ${n === at.i ? "border-amber" : "border-transparent opacity-70 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- served from our own API route */}
                <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Cards in one row that moves sideways: a finger on phones (the next card peeks in), arrows as well */
export function CardRow({ items, labels: L, children }: { items: { id: number; card: React.ReactNode }[]; labels: Labels; /** the heading beside the arrows */ children: React.ReactNode }) {
  const { box, at, go } = useSwipe(items.length);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        {children}
        {!(at.start && at.end) && (
          <div className="flex gap-2">
            <button type="button" onClick={() => go(at.i - 1)} disabled={at.start} aria-label={L.prev} className={`${round} border border-line bg-paper`}>
              <ChevronLeft className="size-5 rtl:-scale-x-100" aria-hidden />
            </button>
            <button type="button" onClick={() => go(at.i + 1)} disabled={at.end} aria-label={L.next} className={`${round} border border-line bg-paper`}>
              <ChevronRight className="size-5 rtl:-scale-x-100" aria-hidden />
            </button>
          </div>
        )}
      </div>
      <ul ref={box} className={`${track} gap-5 py-1`} data-testid="card-row">
        {items.map((x) => (
          <li key={x.id} className="w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2)] lg:w-[calc((100%-2.5rem)/3)]">
            {x.card}
          </li>
        ))}
      </ul>
    </>
  );
}
