"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";

export type NavLink = { href: string; label: string; exact?: boolean; /** a page outside the site's language routes (a plain link, not a client navigation) */ plain?: boolean };

const isActive = (l: NavLink, pathname: string) => (l.exact ? pathname === l.href : pathname === l.href || pathname.startsWith(l.href + "/"));

function Item({ l, active, className, onClick }: { l: NavLink; active: boolean; className: string; onClick?: () => void }) {
  const Tag = l.plain ? "a" : Link;
  return (
    <Tag href={l.href} aria-current={active ? "page" : undefined} className={className} onClick={onClick}>
      {l.label}
    </Tag>
  );
}

/** The main menu on wide screens: every link visible, a line under the current page */
export function SiteNav({ links }: { links: NavLink[] }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Main" data-testid="site-nav" className="flex items-stretch self-stretch gap-0.5">
      {links.map((l) => (
        <Item key={l.href} l={l} active={isActive(l, pathname)} className="site-nav-link" />
      ))}
    </nav>
  );
}

/** The menu button on phones and tablets: opens the whole menu under the bar */
export function MobileMenu({ links, labels, children }: { links: NavLink[]; labels: { menu: string; close: string }; children?: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  // remembers the page it was opened on, so it closes by itself when another page arrives
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpenOn(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={box} className="xl:hidden">
      <button
        ref={button}
        type="button"
        onClick={() => setOpenOn(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="site-menu"
        aria-label={open ? labels.close : labels.menu}
        className="grid size-11 place-items-center rounded-md text-ink hover:bg-stone"
        data-testid="menu-button"
      >
        {open ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
      </button>
      <div id="site-menu" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-7rem)] overflow-y-auto border-y border-line bg-paper shadow-lg" data-testid="mobile-menu">
        <nav aria-label="Main" className="mx-auto max-w-7xl px-4 py-2">
          {links.map((l) => {
            const active = isActive(l, pathname);
            return (
              <Item
                key={l.href}
                l={l}
                active={active}
                onClick={() => setOpenOn(null)}
                className={`flex min-h-12 items-center border-b border-line px-1 text-[16px] last:border-b-0 ${active ? "font-semibold text-ink" : "text-muted"}`}
              />
            );
          })}
        </nav>
        <div className="mx-auto flex max-w-7xl items-center gap-2 border-t border-line px-4 py-3">{children}</div>
      </div>
    </div>
  );
}

/* ---------- dark / light mode (remembered in this browser; the device's setting until chosen) ---------- */

const read = () => document.documentElement.getAttribute("data-theme") ?? "light";
const subscribe = (cb: () => void) => {
  window.addEventListener("site-theme", cb);
  return () => window.removeEventListener("site-theme", cb);
};

export function ThemeButton({ labels }: { labels: { dark: string; light: string } }) {
  const theme = useSyncExternalStore(subscribe, read, () => "light");
  const dark = theme === "dark";
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => {
        const next = dark ? "light" : "dark";
        const root = document.documentElement;
        root.classList.add("theme-switching");
        root.setAttribute("data-theme", next);
        try {
          localStorage.setItem("site-theme", next);
        } catch {}
        window.dispatchEvent(new Event("site-theme"));
        setTimeout(() => root.classList.remove("theme-switching"), 450);
      }}
      className="grid size-10 shrink-0 place-items-center rounded-md text-muted hover:bg-stone hover:text-ink"
      aria-label={dark ? labels.light : labels.dark}
      title={dark ? labels.light : labels.dark}
      data-testid="theme-toggle"
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  );
}
