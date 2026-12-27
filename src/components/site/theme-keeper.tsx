"use client";

import { useLayoutEffect } from "react";

/**
 * Changing the language gives the page a new <html> without the dark/light mark that the head script put there.
 * This puts it back before the new page is painted: the visitor's saved choice, else the device's setting.
 */
export function ThemeKeeper({ lang }: { lang: string }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.hasAttribute("data-theme")) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("site-theme");
    } catch {}
    const dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", dark ? "dark" : "light");
    // the sun/moon button reads it from there
    window.dispatchEvent(new Event("site-theme"));
  }, [lang]);
  return null;
}
