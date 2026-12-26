/** Places that say which city a package is about, besides the city names themselves */
const LANDMARKS: Record<string, string[]> = {
  riyadh: ["بوليفارد", "الدرعية", "القدية", "boulevard", "diriyah", "qiddiya"],
  dammam: ["الخبر", "الظهران", "khobar", "dhahran"],
  alula: ["الحجر", "hegra"],
  jeddah: ["البلد", "al balad"],
};

/** Arabic spelling differences don't matter: أ إ آ -> ا, ة -> ه, ى -> ي */
const plain = (x: string) =>
  x
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

/** The cities a package is about, from its name (Arabic and English): "باقة مكة إلى الطائف" -> makkah, taif */
export function packageCities(name: string, cities: { slug: string; nameAr: string; nameEn: string }[]): string[] {
  const text = plain(name);
  return cities
    .filter((c) => {
      // the short names people write: "مكة" for "مكة المكرمة", "المدينة" for "المدينة المنورة"
      const words = [c.nameAr, c.nameAr.split(" ")[0], c.nameEn, ...(LANDMARKS[c.slug] ?? [])];
      return words.some((w) => w.length > 2 && text.includes(plain(w)));
    })
    .map((c) => c.slug);
}

/**
 * The part of the site's skyline picture behind a package without a photo: Jeddah's fountain, Makkah's clock tower,
 * Riyadh's Kingdom tower; any other city gets plain buildings, never another city's landmark.
 */
const SKYLINE: Record<string, { size: string; at: string }> = {
  jeddah: { size: "270%", at: "0% 70%" },
  makkah: { size: "200%", at: "42% 62%" },
  riyadh: { size: "200%", at: "100% 62%" },
};
export const skylineView = (cities: string[]) => {
  const v = SKYLINE[cities[0]] ?? { size: "320%", at: "85.5% 73%" };
  return { backgroundImage: "url(/hero/skyline-light-1280.webp)", backgroundSize: v.size, backgroundPosition: v.at };
};
