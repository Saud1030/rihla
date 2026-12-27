"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The background photos behind the top section (home page, packages page), shown exactly as uploaded (no veil, no zoom).
 * With more than one, they take turns with a soft cross-fade; with animation off the first one stays.
 * Each photo is fetched one turn ahead, and its turn waits until it has loaded.
 * Reduced-motion users get a still photo.
 */
export function HeroSlides({ urls, animate, seconds, whole = false }: { urls: string[]; animate: boolean; seconds: number; /** the whole photo, nothing cut off */ whole?: boolean }) {
  const [i, setI] = useState(0);
  const [last, setLast] = useState(0); // the furthest photo fetched so far
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!animate || urls.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = (i + 1) % urls.length;
    const fetchNext = setTimeout(() => setLast((x) => Math.max(x, next)), 0);
    const id = setInterval(() => {
      if (box.current?.querySelectorAll("img")[next]?.complete) setI(next);
    }, seconds * 1000);
    return () => {
      clearTimeout(fetchNext);
      clearInterval(id);
    };
  }, [animate, urls.length, seconds, i]);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden" data-animate={animate ? "1" : "0"}>
      {urls.slice(0, last + 1).map((u, n) => (
        // eslint-disable-next-line @next/next/no-img-element -- served from our own API route
        <img
          key={u}
          src={u}
          alt=""
          fetchPriority={n === 0 ? "high" : "low"}
          className={`absolute inset-0 size-full ${whole ? "object-contain" : "object-cover"} transition-opacity duration-[1500ms] ${n === i ? "opacity-100" : "opacity-0"}`}
        />
      ))}
    </div>
  );
}
