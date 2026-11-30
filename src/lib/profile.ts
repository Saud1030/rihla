/**
 * The company profile site served at /profile (static files in public/profile).
 * What the admin can change (Admin -> الملف التعريفي) is one JSON setting, `profile_content`;
 * pictures the admin uploads live in `assets` under `profile:car:<id>` and `profile:partner:<id>`
 * and are served by /api/profile/img/<kind>/<id>. The static site loads /api/profile/content on start.
 */

export type Pair = [ar: string, en: string];

export type ProfileCar = {
  id: string;
  name: string;
  tag: Pair;
  seats: string;
  bags: Pair;
  type: Pair;
  desc: Pair;
  feats: Pair[];
  /** shown on the site; false = hidden */
  on: boolean;
  /** "" = the built-in picture (default cars only), otherwise the version of the uploaded picture */
  img: string;
  /** the built-in picture of a default car, e.g. "/profile/assets/gmc.webp" */
  base: string;
};

export type ProfileService = { id: string; icon: ProfileIcon; title: Pair; text: Pair };
export type ProfilePartner = { id: string; name: string; img: string; base: string };

export const ICONS = ["plane", "city", "clock", "route", "biz", "event", "star"] as const;
export type ProfileIcon = (typeof ICONS)[number];
export const ICON_LABELS: Record<ProfileIcon, string> = {
  plane: "طائرة (مطار)",
  city: "مدينة",
  clock: "ساعة",
  route: "طريق",
  biz: "حقيبة (شركات)",
  event: "تقويم (فعاليات)",
  star: "نجمة (VIP)",
};

export type ProfileContent = {
  contact: { whatsapp: string; phone: string; phone2: string; email: string; address: string };
  stats: { cars: string; buses: string };
  events: { title: Pair; text: Pair };
  cars: ProfileCar[];
  services: ProfileService[];
  partners: ProfilePartner[];
};

export const MAX_CARS = 30;
export const MAX_SERVICES = 12;
export const MAX_PARTNERS = 60;

let n = 0;
export const newProfileId = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const pair = (ar = "", en = ""): Pair => [ar, en];

/** the data of the site as first published (what app.js had built in) */
const DEFAULT_CARS: ProfileCar[] = [
  {
    "id": "gmc-yukon-xl",
    "name": "GMC Yukon XL",
    "tag": [
      "SUV فاخرة",
      "Luxury SUV"
    ],
    "seats": "6–7",
    "bags": [
      "كبيرة",
      "Large"
    ],
    "type": [
      "عائلي / مجموعات",
      "Family / Groups"
    ],
    "desc": [
      "مقصورة واسعة وفخمة للعائلات والمجموعات الصغيرة، مع مساحة أمتعة كبيرة وراحة تامة في المشاوير الطويلة.",
      "A spacious, premium cabin for families and small groups, with generous luggage space and total comfort on long rides."
    ],
    "feats": [
      [
        "مقصورة رحبة تتسع من 6 إلى 7 ركاب",
        "Roomy cabin for 6–7 passengers"
      ],
      [
        "مثالية للعائلات والمجموعات",
        "Ideal for families and groups"
      ],
      [
        "مساحة أمتعة كبيرة للمطارات والسفر",
        "Large luggage space for airport and travel"
      ],
      [
        "راحة عالية في المسافات الطويلة",
        "High comfort on long distances"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/gmc.webp"
  },
  {
    "id": "mercedes-s-class",
    "name": "Mercedes-Benz S-Class",
    "tag": [
      "سيدان تنفيذية",
      "Executive Sedan"
    ],
    "seats": "3–4",
    "bags": [
      "متوسطة",
      "Medium"
    ],
    "type": [
      "VIP / أعمال",
      "VIP / Business"
    ],
    "desc": [
      "قمة الفخامة والهدوء لرجال الأعمال والضيوف المهمين، استقبال مطار وتنقلات تنفيذية بمستوى راقٍ.",
      "Peak luxury and calm for executives and important guests — airport pickups and executive transfers in style."
    ],
    "feats": [
      [
        "أعلى مستويات الفخامة والخصوصية",
        "Top-tier luxury and privacy"
      ],
      [
        "مثالية لرجال الأعمال والمسؤولين",
        "Ideal for executives and officials"
      ],
      [
        "استقبال VIP في المطار",
        "VIP airport reception"
      ],
      [
        "قيادة هادئة ومريحة",
        "Quiet, smooth ride"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/mercedes.webp"
  },
  {
    "id": "hyundai-staria",
    "name": "Hyundai Staria",
    "tag": [
      "ڤان عائلي VIP",
      "VIP Family Van"
    ],
    "seats": "7–9",
    "bags": [
      "كبيرة",
      "Large"
    ],
    "type": [
      "مجموعات / رحلات",
      "Groups / Trips"
    ],
    "desc": [
      "مساحة فسيحة ومقاعد مريحة للمجموعات الأكبر والرحلات بين المدن، بتصميم عصري يلفت النظر.",
      "Spacious seating for larger groups and intercity trips, with a modern head-turning design."
    ],
    "feats": [
      [
        "مقصورة فسيحة تتسع من 7 إلى 9 ركاب",
        "Spacious cabin for 7–9 passengers"
      ],
      [
        "مناسبة للمجموعات والفعاليات",
        "Great for groups and events"
      ],
      [
        "مقاعد مريحة للرحلات الطويلة",
        "Comfortable seats for long trips"
      ],
      [
        "مساحة أمتعة ممتازة",
        "Excellent luggage room"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/staria.webp"
  },
  {
    "id": "ford-taurus",
    "name": "Ford Taurus",
    "tag": [
      "سيدان أنيق",
      "Stylish Sedan"
    ],
    "seats": "3–4",
    "bags": [
      "متوسطة",
      "Medium"
    ],
    "type": [
      "مشاوير يومية",
      "Daily rides"
    ],
    "desc": [
      "سيدان أنيقة ومريحة للمشاوير اليومية والتنقل داخل المدينة، بتصميم عصري ومقصورة مريحة بسعر تنافسي.",
      "A stylish, comfortable sedan for daily rides and city travel, with a modern design and a relaxed cabin."
    ],
    "feats": [
      [
        "مقصورة مريحة تتسع من 3 إلى 4 ركاب",
        "Comfortable cabin for 3–4 passengers"
      ],
      [
        "مناسبة للمشاوير اليومية",
        "Great for everyday rides"
      ],
      [
        "تصميم عصري وأنيق",
        "Modern, stylish design"
      ],
      [
        "خيار عملي للتنقل داخل المدينة",
        "A practical choice for city travel"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/taurus.webp"
  },
  {
    "id": "toyota-camry",
    "name": "Toyota Camry",
    "tag": [
      "سيدان عملي",
      "Practical Sedan"
    ],
    "seats": "3–4",
    "bags": [
      "متوسطة",
      "Medium"
    ],
    "type": [
      "مشاوير يومية",
      "Daily rides"
    ],
    "desc": [
      "سيدان موثوقة وأنيقة للمشاوير اليومية ونقل المطار، بمقصورة هادئة وقيادة سلسة.",
      "A reliable, elegant sedan for daily rides and airport transfers, with a quiet cabin and smooth drive."
    ],
    "feats": [
      [
        "مقصورة مريحة تتسع من 3 إلى 4 ركاب",
        "Comfortable cabin for 3–4 passengers"
      ],
      [
        "مناسبة للمشاوير اليومية والمطار",
        "Great for daily rides and airport runs"
      ],
      [
        "تصميم عصري وأنيق",
        "Modern, elegant design"
      ],
      [
        "قيادة هادئة وسلسة",
        "Quiet, smooth drive"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/camry.webp"
  },
  {
    "id": "toyota-hiace",
    "name": "Toyota HiAce",
    "tag": [
      "ڤان للمجموعات",
      "Group Van"
    ],
    "seats": "9–13",
    "bags": [
      "كبيرة",
      "Large"
    ],
    "type": [
      "مجموعات / فعاليات",
      "Groups / Events"
    ],
    "desc": [
      "ڤان واسع للمجموعات والوفود والفعاليات، يجمع الراحة والمساحة وسهولة الحركة داخل المدينة.",
      "A roomy van for groups, delegations and events, combining comfort, space and easy city movement."
    ],
    "feats": [
      [
        "مقصورة تتسع من 9 إلى 13 راكباً",
        "Cabin for 9–13 passengers"
      ],
      [
        "مثالي للوفود والفعاليات",
        "Ideal for delegations and events"
      ],
      [
        "مساحة أمتعة كبيرة",
        "Large luggage space"
      ],
      [
        "سهولة التنقل داخل المدينة",
        "Easy to move around the city"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/hiace.webp"
  },
  {
    "id": "toyota-coaster",
    "name": "Toyota Coaster",
    "tag": [
      "حافلة متوسطة",
      "Midsize Bus"
    ],
    "seats": "18–23",
    "bags": [
      "كبيرة",
      "Large"
    ],
    "type": [
      "وفود / فعاليات",
      "Delegations / Events"
    ],
    "desc": [
      "حافلة متوسطة مثالية للمجموعات الكبيرة والمؤتمرات والرحلات السياحية، بمقاعد مريحة ومساحة رحبة.",
      "A midsize bus for larger groups, conferences and tours, with comfortable seats and generous space."
    ],
    "feats": [
      [
        "تتسع من 18 إلى 23 راكباً",
        "Seats 18–23 passengers"
      ],
      [
        "مناسبة للمؤتمرات والرحلات",
        "Suited to conferences and tours"
      ],
      [
        "مقاعد مريحة وتكييف قوي",
        "Comfortable seats and strong A/C"
      ],
      [
        "مساحة أمتعة واسعة",
        "Spacious luggage room"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/coaster.webp"
  },
  {
    "id": "mercedes-coach",
    "name": "Mercedes-Benz Coach",
    "tag": [
      "حافلة فاخرة",
      "Luxury Coach"
    ],
    "seats": "40–50",
    "bags": [
      "كبيرة جداً",
      "Extra large"
    ],
    "type": [
      "مؤتمرات / وفود كبيرة",
      "Conferences / Large groups"
    ],
    "desc": [
      "حافلة فاخرة للمجموعات الكبيرة والمؤتمرات والفعاليات والرحلات بين المدن، براحة عالية وتجهيز راقٍ.",
      "A luxury coach for large groups, conferences, events and intercity trips, with high comfort and refined fit-out."
    ],
    "feats": [
      [
        "تتسع من 40 إلى 50 راكباً",
        "Seats 40–50 passengers"
      ],
      [
        "مثالية للمؤتمرات والفعاليات الكبرى",
        "Ideal for conferences and major events"
      ],
      [
        "مقاعد مريحة للرحلات الطويلة",
        "Comfortable seats for long trips"
      ],
      [
        "مساحة أمتعة كبيرة جداً",
        "Extra-large luggage hold"
      ]
    ],
    "on": true,
    "img": "",
    "base": "/profile/assets/bus.webp"
  }
];
const DEFAULT_SERVICES: ProfileService[] = [
  {
    "id": "s1",
    "icon": "plane",
    "title": [
      "نقل المطارات",
      "Airport Transfers"
    ],
    "text": [
      "استقبال وتوصيل من وإلى المطار بدقة في المواعيد ومساعدة بالأمتعة.",
      "On-time pickup and drop-off to and from the airport, with luggage help."
    ]
  },
  {
    "id": "s2",
    "icon": "city",
    "title": [
      "مشاوير داخل المدينة",
      "City Rides"
    ],
    "text": [
      "تنقّل مريح داخل المدينة لأي وجهة، لحظة طلبك.",
      "Comfortable rides across the city, whenever you need them."
    ]
  },
  {
    "id": "s3",
    "icon": "clock",
    "title": [
      "حجز بالساعة / اليوم",
      "Hourly / Daily Hire"
    ],
    "text": [
      "سيارة مع سائق تحت تصرفك لمدة تحددها أنت.",
      "A car and driver at your disposal for as long as you choose."
    ]
  },
  {
    "id": "s4",
    "icon": "route",
    "title": [
      "رحلات بين المدن",
      "Intercity Trips"
    ],
    "text": [
      "رحلات طويلة براحة وأمان مع سائقين محترفين.",
      "Long-distance trips with comfort and safety, driven by professionals."
    ]
  },
  {
    "id": "s5",
    "icon": "biz",
    "title": [
      "خدمات الشركات",
      "Corporate Service"
    ],
    "text": [
      "حلول نقل للشركات والوفود والفعاليات حسب احتياجكم.",
      "Transport solutions for companies, delegations and events."
    ]
  },
  {
    "id": "s6",
    "icon": "event",
    "title": [
      "المؤتمرات والفعاليات",
      "Conferences & Events"
    ],
    "text": [
      "نوفّر سيارات وحافلات لنقل الوفود والضيوف في المؤتمرات والفعاليات.",
      "Cars and coaches to move delegates and guests at conferences and events."
    ]
  },
  {
    "id": "s7",
    "icon": "star",
    "title": [
      "استقبال VIP",
      "VIP Reception"
    ],
    "text": [
      "خدمة راقية للضيوف المهمين من لحظة الوصول.",
      "Refined service for important guests from the moment they arrive."
    ]
  }
];
const DEFAULT_PARTNERS: ProfilePartner[] = [
  {
    "id": "d01",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p01.png"
  },
  {
    "id": "d02",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p02.png"
  },
  {
    "id": "d03",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p03.png"
  },
  {
    "id": "d04",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p04.png"
  },
  {
    "id": "d05",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p05.png"
  },
  {
    "id": "d06",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p06.png"
  },
  {
    "id": "d07",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p07.png"
  },
  {
    "id": "d08",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p08.png"
  },
  {
    "id": "d09",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p09.png"
  },
  {
    "id": "d10",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p10.png"
  },
  {
    "id": "d11",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p11.png"
  },
  {
    "id": "d12",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p12.png"
  },
  {
    "id": "d13",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p13.png"
  },
  {
    "id": "d14",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p14.png"
  },
  {
    "id": "d15",
    "name": "",
    "img": "",
    "base": "/profile/assets/partners/p15.png"
  }
];

export function defaultProfile(): ProfileContent {
  return structuredClone({
    contact: { whatsapp: "966557002715", phone: "+966 55 700 2715", phone2: "+966 51 156 8189", email: "transportation@mightyh.com", address: "" },
    stats: { cars: "+150", buses: "+50" },
    events: {
      title: pair("نوفّر سيارات لمؤتمراتكم وفعالياتكم", "Cars for your conferences & events"),
      text: pair(
        "من السيدان الفاخر إلى الڤانات والكوستر والحافلات الكبيرة — نجهّز لكم أسطولاً يناسب عدد ضيوفكم ووفودكم، بسائقين محترفين وتنسيق دقيق مع جدول الفعالية.",
        "From executive sedans to vans, coasters and full-size coaches — we prepare a fleet that fits your guests and delegations, with professional drivers and precise coordination with your event schedule.",
      ),
    },
    cars: DEFAULT_CARS,
    services: DEFAULT_SERVICES,
    partners: DEFAULT_PARTNERS,
  });
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const asPair = (v: unknown, max: number, fallback: Pair = pair()): Pair =>
  Array.isArray(v) ? [str(v[0], max), str(v[1], max)] : fallback;
const safeId = (v: unknown) => {
  const id = str(v, 40);
  return /^[A-Za-z0-9_-]+$/.test(id) ? id : "";
};
/** a built-in picture must be one of the site's own files */
const safeBase = (v: unknown) => {
  const b = str(v, 120);
  return /^\/profile\/assets\/[A-Za-z0-9_./-]+$/.test(b) && !b.includes("..") ? b : "";
};

/** Read the saved JSON (or nothing) into a valid profile; anything missing or wrong falls back to the default */
export function parseProfile(json: string | undefined | null): ProfileContent {
  const def = defaultProfile();
  if (!json) return def;
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(json);
  } catch {
    return def;
  }
  if (!raw || typeof raw !== "object") return def;
  const c = (raw.contact ?? {}) as Record<string, unknown>;
  const st = (raw.stats ?? {}) as Record<string, unknown>;
  const ev = (raw.events ?? {}) as Record<string, unknown>;
  const out: ProfileContent = {
    contact: {
      whatsapp: str(c.whatsapp, 20).replace(/\D/g, ""),
      phone: str(c.phone, 30),
      phone2: str(c.phone2, 30),
      email: str(c.email, 100),
      address: str(c.address, 200),
    },
    stats: { cars: str(st.cars, 12), buses: str(st.buses, 12) },
    events: { title: asPair(ev.title, 120, def.events.title), text: asPair(ev.text, 600, def.events.text) },
    cars: [],
    services: [],
    partners: [],
  };
  for (const x of (Array.isArray(raw.cars) ? raw.cars : []).slice(0, MAX_CARS)) {
    const o = x as Record<string, unknown>;
    const id = safeId(o.id);
    if (!id || !str(o.name, 80)) continue;
    out.cars.push({
      id,
      name: str(o.name, 80),
      tag: asPair(o.tag, 60),
      seats: str(o.seats, 20),
      bags: asPair(o.bags, 40),
      type: asPair(o.type, 60),
      desc: asPair(o.desc, 400),
      feats: (Array.isArray(o.feats) ? o.feats : []).slice(0, 8).map((f) => asPair(f, 120)).filter((f) => f[0] || f[1]),
      on: o.on !== false,
      img: str(o.img, 20).replace(/[^A-Za-z0-9]/g, ""),
      base: safeBase(o.base),
    });
  }
  for (const x of (Array.isArray(raw.services) ? raw.services : []).slice(0, MAX_SERVICES)) {
    const o = x as Record<string, unknown>;
    const id = safeId(o.id);
    if (!id) continue;
    out.services.push({
      id,
      icon: (ICONS as readonly string[]).includes(String(o.icon)) ? (o.icon as ProfileIcon) : "star",
      title: asPair(o.title, 80),
      text: asPair(o.text, 240),
    });
  }
  for (const x of (Array.isArray(raw.partners) ? raw.partners : []).slice(0, MAX_PARTNERS)) {
    const o = x as Record<string, unknown>;
    const id = safeId(o.id);
    if (!id) continue;
    out.partners.push({ id, name: str(o.name, 80), img: str(o.img, 20).replace(/[^A-Za-z0-9]/g, ""), base: safeBase(o.base) });
  }
  return out;
}

export const carImgUrl = (c: { id: string; img: string; base: string }) =>
  c.img ? `/api/profile/img/car/${c.id}?v=${c.img}` : c.base;
export const partnerImgUrl = (p: { id: string; img: string; base: string }) =>
  p.img ? `/api/profile/img/partner/${p.id}?v=${p.img}` : p.base;

/** What the static site gets: the same shapes app.js already uses, pictures turned into URLs, hidden items left out */
export function publicProfile(p: ProfileContent) {
  return {
    contact: p.contact,
    stats: p.stats,
    events: p.events,
    cars: p.cars
      .filter((c) => c.on && (c.img || c.base))
      .map((c) => ({ id: c.id, img: carImgUrl(c), name: c.name, tag: c.tag, seats: c.seats, bags: c.bags, type: c.type, desc: c.desc, feats: c.feats })),
    services: p.services.map((s) => [s.icon, s.title, s.text]),
    partners: p.partners.filter((x) => x.img || x.base).map((x) => ({ name: x.name, logo: partnerImgUrl(x) })),
  };
}
