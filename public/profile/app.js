/* =========================================================
   Mighty Hands — مايتي هاندز
   عدّل هذه الإعدادات لتفعيل الإرسال الحقيقي وبيانات التواصل
   ========================================================= */
const CONFIG = {
  whatsapp: '966557002715',            // رقم واتساب بالصيغة الدولية بدون + ولا أصفار، مثال: '9665XXXXXXXX' — يفعّل أزرار واتساب للمؤتمرات والفعاليات
  phone: '+966 55 700 2715',
  phone2: '+966 51 156 8189',               // يظهر في صفحة التواصل والفوتر لو عبّيته
  email: 'transportation@mightyh.com',               // يظهر في صفحة التواصل والفوتر لو عبّيته
  address: '',             // العنوان (اختياري)
  mainSite: 'https://www.mhryd.com'
};

let STATS = { cars: '+150', buses: '+50' };
let EVENTS = {
  title: ['نوفّر سيارات لمؤتمراتكم وفعالياتكم', 'Cars for your conferences & events'],
  text: ['من السيدان الفاخر إلى الڤانات والكوستر والحافلات الكبيرة — نجهّز لكم أسطولاً يناسب عدد ضيوفكم ووفودكم، بسائقين محترفين وتنسيق دقيق مع جدول الفعالية.', 'From executive sedans to vans, coasters and full-size coaches — we prepare a fleet that fits your guests and delegations, with professional drivers and precise coordination with your event schedule.']
};

/* المحتوى من لوحة التحكم (/admin/profile): إن تعذّر الوصول نعرض المحتوى المدمج أعلاه */
async function loadRemote() {
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch('/api/profile/content', { signal: ctl.signal }); clearTimeout(t);
    if (!r.ok) return;
    const d = await r.json();
    if (d.contact) Object.assign(CONFIG, d.contact);
    if (d.stats) STATS = d.stats;
    if (d.events) EVENTS = d.events;
    if (Array.isArray(d.cars) && d.cars.length) CARS = d.cars;
    if (Array.isArray(d.services) && d.services.length) SERVICES = d.services;
    if (Array.isArray(d.partners)) PARTNERS = d.partners;
  } catch (e) { /* المحتوى المدمج */ }
}

let lang = 'ar';
const L = (ar, en) => (lang === 'ar' ? ar : en);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nm = n => n.replace(/(\S+-\S+)/g, '<span class="nw">$1</span>');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

/* ---------- data ---------- */
let CARS = [
  { id: 'gmc-yukon-xl', img: '/profile/assets/gmc.webp', name: 'GMC Yukon XL',
    tag: ['SUV فاخرة', 'Luxury SUV'], seats: '6–7', bags: ['كبيرة', 'Large'], type: ['عائلي / مجموعات', 'Family / Groups'],
    desc: ['مقصورة واسعة وفخمة للعائلات والمجموعات الصغيرة، مع مساحة أمتعة كبيرة وراحة تامة في المشاوير الطويلة.', 'A spacious, premium cabin for families and small groups, with generous luggage space and total comfort on long rides.'],
    feats: [['مقصورة رحبة تتسع من 6 إلى 7 ركاب', 'Roomy cabin for 6–7 passengers'], ['مثالية للعائلات والمجموعات', 'Ideal for families and groups'], ['مساحة أمتعة كبيرة للمطارات والسفر', 'Large luggage space for airport and travel'], ['راحة عالية في المسافات الطويلة', 'High comfort on long distances']] },
  { id: 'mercedes-s-class', img: '/profile/assets/mercedes.webp', name: 'Mercedes-Benz S-Class',
    tag: ['سيدان تنفيذية', 'Executive Sedan'], seats: '3–4', bags: ['متوسطة', 'Medium'], type: ['VIP / أعمال', 'VIP / Business'],
    desc: ['قمة الفخامة والهدوء لرجال الأعمال والضيوف المهمين، استقبال مطار وتنقلات تنفيذية بمستوى راقٍ.', 'Peak luxury and calm for executives and important guests — airport pickups and executive transfers in style.'],
    feats: [['أعلى مستويات الفخامة والخصوصية', 'Top-tier luxury and privacy'], ['مثالية لرجال الأعمال والمسؤولين', 'Ideal for executives and officials'], ['استقبال VIP في المطار', 'VIP airport reception'], ['قيادة هادئة ومريحة', 'Quiet, smooth ride']] },
  { id: 'hyundai-staria', img: '/profile/assets/staria.webp', name: 'Hyundai Staria',
    tag: ['ڤان عائلي VIP', 'VIP Family Van'], seats: '7–9', bags: ['كبيرة', 'Large'], type: ['مجموعات / رحلات', 'Groups / Trips'],
    desc: ['مساحة فسيحة ومقاعد مريحة للمجموعات الأكبر والرحلات بين المدن، بتصميم عصري يلفت النظر.', 'Spacious seating for larger groups and intercity trips, with a modern head-turning design.'],
    feats: [['مقصورة فسيحة تتسع من 7 إلى 9 ركاب', 'Spacious cabin for 7–9 passengers'], ['مناسبة للمجموعات والفعاليات', 'Great for groups and events'], ['مقاعد مريحة للرحلات الطويلة', 'Comfortable seats for long trips'], ['مساحة أمتعة ممتازة', 'Excellent luggage room']] },
  { id: 'ford-taurus', img: '/profile/assets/taurus.webp', name: 'Ford Taurus',
    tag: ['سيدان أنيق', 'Stylish Sedan'], seats: '3–4', bags: ['متوسطة', 'Medium'], type: ['مشاوير يومية', 'Daily rides'],
    desc: ['سيدان أنيقة ومريحة للمشاوير اليومية والتنقل داخل المدينة، بتصميم عصري ومقصورة مريحة بسعر تنافسي.', 'A stylish, comfortable sedan for daily rides and city travel, with a modern design and a relaxed cabin.'],
    feats: [['مقصورة مريحة تتسع من 3 إلى 4 ركاب', 'Comfortable cabin for 3–4 passengers'], ['مناسبة للمشاوير اليومية', 'Great for everyday rides'], ['تصميم عصري وأنيق', 'Modern, stylish design'], ['خيار عملي للتنقل داخل المدينة', 'A practical choice for city travel']] },
  { id: 'toyota-camry', img: '/profile/assets/camry.webp', name: 'Toyota Camry',
    tag: ['سيدان عملي', 'Practical Sedan'], seats: '3–4', bags: ['متوسطة', 'Medium'], type: ['مشاوير يومية', 'Daily rides'],
    desc: ['سيدان موثوقة وأنيقة للمشاوير اليومية ونقل المطار، بمقصورة هادئة وقيادة سلسة.', 'A reliable, elegant sedan for daily rides and airport transfers, with a quiet cabin and smooth drive.'],
    feats: [['مقصورة مريحة تتسع من 3 إلى 4 ركاب', 'Comfortable cabin for 3–4 passengers'], ['مناسبة للمشاوير اليومية والمطار', 'Great for daily rides and airport runs'], ['تصميم عصري وأنيق', 'Modern, elegant design'], ['قيادة هادئة وسلسة', 'Quiet, smooth drive']] },
  { id: 'toyota-hiace', img: '/profile/assets/hiace.webp', name: 'Toyota HiAce',
    tag: ['ڤان للمجموعات', 'Group Van'], seats: '9–13', bags: ['كبيرة', 'Large'], type: ['مجموعات / فعاليات', 'Groups / Events'],
    desc: ['ڤان واسع للمجموعات والوفود والفعاليات، يجمع الراحة والمساحة وسهولة الحركة داخل المدينة.', 'A roomy van for groups, delegations and events, combining comfort, space and easy city movement.'],
    feats: [['مقصورة تتسع من 9 إلى 13 راكباً', 'Cabin for 9–13 passengers'], ['مثالي للوفود والفعاليات', 'Ideal for delegations and events'], ['مساحة أمتعة كبيرة', 'Large luggage space'], ['سهولة التنقل داخل المدينة', 'Easy to move around the city']] },
  { id: 'toyota-coaster', img: '/profile/assets/coaster.webp', name: 'Toyota Coaster',
    tag: ['حافلة متوسطة', 'Midsize Bus'], seats: '18–23', bags: ['كبيرة', 'Large'], type: ['وفود / فعاليات', 'Delegations / Events'],
    desc: ['حافلة متوسطة مثالية للمجموعات الكبيرة والمؤتمرات والرحلات السياحية، بمقاعد مريحة ومساحة رحبة.', 'A midsize bus for larger groups, conferences and tours, with comfortable seats and generous space.'],
    feats: [['تتسع من 18 إلى 23 راكباً', 'Seats 18–23 passengers'], ['مناسبة للمؤتمرات والرحلات', 'Suited to conferences and tours'], ['مقاعد مريحة وتكييف قوي', 'Comfortable seats and strong A/C'], ['مساحة أمتعة واسعة', 'Spacious luggage room']] },
  { id: 'mercedes-coach', img: '/profile/assets/bus.webp', name: 'Mercedes-Benz Coach',
    tag: ['حافلة فاخرة', 'Luxury Coach'], seats: '40–50', bags: ['كبيرة جداً', 'Extra large'], type: ['مؤتمرات / وفود كبيرة', 'Conferences / Large groups'],
    desc: ['حافلة فاخرة للمجموعات الكبيرة والمؤتمرات والفعاليات والرحلات بين المدن، براحة عالية وتجهيز راقٍ.', 'A luxury coach for large groups, conferences, events and intercity trips, with high comfort and refined fit-out.'],
    feats: [['تتسع من 40 إلى 50 راكباً', 'Seats 40–50 passengers'], ['مثالية للمؤتمرات والفعاليات الكبرى', 'Ideal for conferences and major events'], ['مقاعد مريحة للرحلات الطويلة', 'Comfortable seats for long trips'], ['مساحة أمتعة كبيرة جداً', 'Extra-large luggage hold']] }
];

const IC = {
  plane: '<path d="M2 16l20-8-6 14-3-6-6-2zM13 16l9-8"/>',
  city: '<path d="M3 21V9l6-3v15M9 21V4l8 3v14M3 21h18M13 11h2M13 15h2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 000-6H9a3 3 0 010-6h6.5"/>',
  biz: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',
  event: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 15h3"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
};
let SERVICES = [
  ['plane', ['نقل المطارات', 'Airport Transfers'], ['استقبال وتوصيل من وإلى المطار بدقة في المواعيد ومساعدة بالأمتعة.', 'On-time pickup and drop-off to and from the airport, with luggage help.']],
  ['city', ['مشاوير داخل المدينة', 'City Rides'], ['تنقّل مريح داخل المدينة لأي وجهة، لحظة طلبك.', 'Comfortable rides across the city, whenever you need them.']],
  ['clock', ['حجز بالساعة / اليوم', 'Hourly / Daily Hire'], ['سيارة مع سائق تحت تصرفك لمدة تحددها أنت.', 'A car and driver at your disposal for as long as you choose.']],
  ['route', ['رحلات بين المدن', 'Intercity Trips'], ['رحلات طويلة براحة وأمان مع سائقين محترفين.', 'Long-distance trips with comfort and safety, driven by professionals.']],
  ['biz', ['خدمات الشركات', 'Corporate Service'], ['حلول نقل للشركات والوفود والفعاليات حسب احتياجكم.', 'Transport solutions for companies, delegations and events.']],
  ['event', ['المؤتمرات والفعاليات', 'Conferences & Events'], ['نوفّر سيارات وحافلات لنقل الوفود والضيوف في المؤتمرات والفعاليات.', 'Cars and coaches to move delegates and guests at conferences and events.']],
  ['star', ['استقبال VIP', 'VIP Reception'], ['خدمة راقية للضيوف المهمين من لحظة الوصول.', 'Refined service for important guests from the moment they arrive.']]
];
/* الشركاء: أضف الشعار في assets/partners/ ثم اكتب مساره هنا، مثال: { name: 'اسم الشريك', logo: '/profile/assets/partners/name.png' } */
let PARTNERS = [
  { name: '', logo: '/profile/assets/partners/p01.png' },
  { name: '', logo: '/profile/assets/partners/p02.png' },
  { name: '', logo: '/profile/assets/partners/p03.png' },
  { name: '', logo: '/profile/assets/partners/p04.png' },
  { name: '', logo: '/profile/assets/partners/p05.png' },
  { name: '', logo: '/profile/assets/partners/p06.png' },
  { name: '', logo: '/profile/assets/partners/p07.png' },
  { name: '', logo: '/profile/assets/partners/p08.png' },
  { name: '', logo: '/profile/assets/partners/p09.png' },
  { name: '', logo: '/profile/assets/partners/p10.png' },
  { name: '', logo: '/profile/assets/partners/p11.png' },
  { name: '', logo: '/profile/assets/partners/p12.png' },
  { name: '', logo: '/profile/assets/partners/p13.png' },
  { name: '', logo: '/profile/assets/partners/p14.png' },
  { name: '', logo: '/profile/assets/partners/p15.png' }
];
const STEPS = [
  [['اختر مركبتك', 'Choose your vehicle'], ['من أسطولنا الفاخر ما يناسب عدد الركاب وطبيعة رحلتك.', 'Pick from our premium fleet the one that fits your passengers and trip.']],
  [['حدّد الوجهة والوقت', 'Set route and time'], ['احجزها عبر mhryd.com واكتب موقع الانطلاق والوجهة وموعدك.', 'Book it at mhryd.com and enter pickup, destination and time.']],
  [['استرخِ ونحن نوصلك', 'Relax, we drive'], ['سائق محترف يصلك في الموعد ويوصلك براحة وأمان.', 'A professional driver meets you on time and gets you there in comfort.']]
];

/* ---------- icons ---------- */
const ARROW = '<svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const svgIc = k => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;

/* ---------- state ---------- */

/* =========================================================
   Templates
   ========================================================= */
const nav = () => [['#home', L('الرئيسية', 'Home')], ['#fleet', L('الأسطول', 'Fleet')], ['#services', L('الخدمات', 'Services')], ['#about', L('من نحن', 'About')], ['#contact', L('تواصل معنا', 'Contact')]];

function renderHeader() {
  $('#hdr').innerHTML = `
    <a href="#home" class="brand" aria-label="Mighty Hands"><img src="/profile/assets/logo.png" alt="Mighty Hands"></a>
    <nav class="nav">${nav().map(n => `<a href="${n[0]}" data-nav="${n[0]}">${n[1]}</a>`).join('')}</nav>
    <div class="hdr-actions">
<button class="pill theme-btn" id="themeBtn" aria-label="${L('تبديل الوضع الفاتح / الداكن', 'Toggle light / dark mode')}" title="${L('الوضع الفاتح / الداكن', 'Light / dark')}"><svg class="i-moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>
      <button class="pill lang" id="langBtn">${lang === 'ar' ? 'EN' : 'عربي'}</button>
      <a class="pill fill mag" id="bookBtn" href="${CONFIG.mainSite}" target="_blank" rel="noopener">${L('احجز عبر mhryd.com', 'Book at mhryd.com')}</a>
      <button class="burger" id="burger" aria-label="Menu"><i></i><i></i></button>
    </div>`;
  let mm = $('#mmenu');
  if (!mm) { mm = document.createElement('div'); mm.id = 'mmenu'; document.body.appendChild(mm); }
  mm.innerHTML = nav().map(n => `<a href="${n[0]}">${n[1]}</a>`).join('') + `<a class="pill fill" href="${CONFIG.mainSite}" target="_blank" rel="noopener">${L('احجز عبر mhryd.com', 'Book at mhryd.com')}</a><button class="pill" id="langBtn2">${lang === 'ar' ? 'English' : 'العربية'}</button>`;
  markNav();
}
function markNav() {
  const h = location.hash || '#home';
  $$('.nav a').forEach(a => a.classList.toggle('active', a.dataset.nav === h || (a.dataset.nav !== '#home' && h.startsWith(a.dataset.nav))));
}

function renderFooter() {
  $('#ftr').innerHTML = `
    <div class="ft-grid">
      <div><img src="/profile/assets/logo.png" alt="Mighty Hands"><p>${L('خدمة مشاوير وحجز سيارات فاخرة مع سائقين محترفين — راحتك أمانة بين أيدٍ أمينة.', 'Premium rides and car booking with professional drivers — your comfort, in trusted hands.')}</p></div>
      <div><h4>${L('الصفحات', 'Pages')}</h4><ul>${nav().map(n => `<li><a href="${n[0]}">${n[1]}</a></li>`).join('')}</ul></div>
      <div><h4>${L('الأسطول', 'Fleet')}</h4><ul>${CARS.map(c => `<li><a href="#fleet-${c.id}">${c.name}</a></li>`).join('')}</ul></div>
      <div><h4>${L('تواصل', 'Contact')}</h4><ul>
        ${CONFIG.phone ? `<li><a href="tel:${CONFIG.phone}" dir="ltr">${CONFIG.phone}</a></li>` : ''}
        ${CONFIG.phone2 ? `<li><a href="tel:${CONFIG.phone2}" dir="ltr">${CONFIG.phone2}</a></li>` : ''}
        ${CONFIG.email ? `<li><a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>` : ''}
        <li><a href="${CONFIG.mainSite}" target="_blank" rel="noopener">mhryd.com</a></li></ul></div>
    </div>
    <div class="ft-bot"><span>© ${new Date().getFullYear()} Mighty Hands — مايتي هاندز</span><span>${L('جميع الحقوق محفوظة', 'All rights reserved')}</span></div>`;
}

const ctaBtn = (label, href, cls = 'primary') => `<a class="btn ${cls} mag" href="${href}">${label}${ARROW}</a>`;
const bookLink = (label, cls = 'btn primary mag', extra = '') => `<a class="${cls}" href="${CONFIG.mainSite}" target="_blank" rel="noopener" ${extra}>${label}${cls.startsWith('btn') ? ARROW : ''}</a>`;
const waLink = (label, cls = 'btn ghost mag') => CONFIG.whatsapp ? `<a class="${cls}" href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(L('مرحباً، أرغب بالاستفسار عن سيارات للمؤتمرات والفعاليات.', 'Hello, I would like to enquire about cars for conferences and events.'))}" target="_blank" rel="noopener">${label}${ARROW}</a>` : '';
const partnersSec = () => `
    <section class="sec partners"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow" data-r>${L('شركاؤنا', 'Our partners')}</span><h2 class="h-lg" data-split>${L('شركاء *النجاح*', 'Partners in *success*')}</h2></div></div>
      <div class="pgrid">${PARTNERS.map((p, i) => `<div class="pt${p.logo ? '' : ' empty'}" data-r style="--d:${(i % 6) * .06}s">${p.logo ? `<img src="${p.logo}" alt="${p.name}" loading="lazy">` : `<span>${L('شعار الشريك', 'Partner logo')}</span>`}</div>`).join('')}</div>
    </div></section>`;
const eventsSec = () => `
    <section class="sec events"><div class="wrap">
      <div class="ev-card" data-r>
        <div><span class="eyebrow">${L('المؤتمرات والفعاليات', 'Conferences & Events')}</span>
        <h2 class="h-lg">${L(EVENTS.title[0], EVENTS.title[1])}</h2>
        <p>${L(EVENTS.text[0], EVENTS.text[1])}</p></div>
        <div class="ev-cta">${waLink(L('تواصل عبر واتساب', 'Chat on WhatsApp'), 'btn primary mag')}</div>
      </div>
    </div></section>`;
const marquee = () => {
  const one = `<span>Mighty Hands <b>●</b></span><span class="fill">مايتي هاندز <b>●</b></span><span>Premium Rides <b>●</b></span><span class="fill">رحلة بفخامة <b>●</b></span>`;
  return `<div class="marquee" aria-hidden="true"><div class="marquee-track">${one.repeat(4)}</div></div>`;
};

const pages = {
  home() {
    return `
    <section class="hero">
      <div class="hero-bgtext" aria-hidden="true">MIGHTY HANDS</div><canvas class="fx" aria-hidden="true"></canvas>
      <div class="wrap hero-grid">
        <div>
          <span class="eyebrow" data-r>${L('خدمة مشاوير وحجز سيارات', 'Rides & Car Booking')}</span>
          <h1 class="h-xl" data-split>${L('رحلة بفخامة، *بأيادٍ* أمينة', 'Premium rides, in *trusted* hands')}</h1>
          <p class="lead" data-r style="--d:.35s">${L('سيارات فاخرة وسائقون محترفون — من المطار إلى وجهتك، براحة ودقة وأمان.', 'Premium cars and professional drivers — from the airport to your destination, with comfort, precision and safety.')}</p>
          <div class="hero-cta" data-r style="--d:.5s">
            ${bookLink(L('احجز عبر mhryd.com', 'Book at mhryd.com'), 'btn primary mag', '')}
            ${ctaBtn(L('استعرض الأسطول', 'Explore fleet'), '#fleet', 'ghost')}
          </div>
        </div>
        <div class="hero-car" id="heroCar" data-cursor="view" data-label="${L('عرض', 'View')}" data-href="#fleet-${CARS[0].id}">
          <div class="glow"></div><div class="ring"></div><div class="floor"></div>
          <div class="rw"><img src="${CARS[0].img}" alt="${CARS[0].name}"><img class="refl" src="${CARS[0].img}" alt="" aria-hidden="true"></div>
        </div>
      </div>
      <div class="hero-meta"><span>${L('أسطول فاخر • سائقون محترفون', 'Premium fleet • Professional drivers')}</span><span class="scroll-ind">${L('مرر للأسفل', 'Scroll')} <i></i></span></div>
    </section>
    ${marquee()}
    <section class="stats">
      <div class="stat" data-r><b dir="ltr">${STATS.cars}</b><span>${L('سيارة في أسطولنا', 'Cars in our fleet')}</span></div>
      <div class="stat" data-r style="--d:.1s"><b dir="ltr">${STATS.buses}</b><span>${L('حافلة', 'Buses')}</span></div>
      <div class="stat" data-r style="--d:.2s"><b>24/7</b><span>${L('جاهزون لطلبك', 'Ready for your request')}</span></div>
    </section>
    <section class="intro"><div class="wrap">
      <span class="eyebrow" data-r>${L('من نحن', 'Who we are')}</span>
      <p class="big" data-split>${L('في مايتي هاندز نؤمن أن الرحلة جزء من التجربة. لذلك نجمع بين الفخامة والدقة والاحترافية، حتى تصل وأنت مرتاح.', 'At Mighty Hands, the journey is part of the experience. We combine luxury, punctuality and professionalism so you arrive at ease.')}</p>
      <div style="margin-top:40px" data-r>${ctaBtn(L('تعرّف علينا', 'Learn more'), '#about', 'ghost')}</div>
    </div></section>
    <section class="pin" id="pin" style="height:${CARS.length * 95 + 60}vh">
      <div class="pin-in">
        <div class="pin-big" id="pinBig" aria-hidden="true">01</div>
        <div class="wrap pin-head"><span class="eyebrow">${L('أسطولنا', 'Our fleet')}</span></div>
        <div class="wrap pin-grid">
          <div class="pin-text">${CARS.map((c, i) => `
            <div class="pin-item${i ? '' : ' act'}"><span class="tag">${L(c.tag[0], c.tag[1])}</span><h3>${nm(c.name)}</h3><p>${L(c.desc[0], c.desc[1])}</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap">${bookLink(L('احجز عبر mhryd.com', 'Book at mhryd.com'))}${ctaBtn(L('التفاصيل', 'Details'), '#fleet-' + c.id, 'ghost')}</div></div>`).join('')}
          </div>
          <div class="pin-stage"><div class="glow"></div><div class="ring"></div>${CARS.map((c, i) => `<div class="pin-car${i ? '' : ' act'}"><div class="rw"><img src="${c.img}" alt="${c.name}"><img class="refl" src="${c.img}" alt="" aria-hidden="true"></div></div>`).join('')}</div>
        </div>
        <div class="pin-ui"><span id="pinNum">01</span><div class="bar"><i id="pinBar"></i></div><span>0${CARS.length}</span></div>
      </div>
    </section>
    <section class="sec"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow" data-r>${L('خدماتنا', 'Services')}</span><h2 class="h-lg" data-split>${L('كل ما تحتاجه في مشوارك', 'Everything your journey needs')}</h2></div>${ctaBtn(L('كل الخدمات', 'All services'), '#services', 'ghost')}</div>
      ${servicesGrid()}
    </div></section>
    ${eventsSec()}
    ${partnersSec()}
    <section class="sec" style="padding-top:0"><div class="wrap">
      <div class="sec-head"><div><span class="eyebrow" data-r>${L('كيف نعمل', 'How it works')}</span><h2 class="h-lg" data-split>${L('ثلاث خطوات فقط', 'Just three steps')}</h2></div></div>
      <div class="steps">${STEPS.map((s, i) => `<div class="step" style="--d:${i * .12}s"><div class="ln"><i></i></div><b>0${i + 1}</b><h3>${L(s[0][0], s[0][1])}</h3><p>${L(s[1][0], s[1][1])}</p></div>`).join('')}</div>
    </div></section>
    <section class="cta"><div class="wrap">
      <span class="eyebrow" data-r>${L('جاهز لرحلتك؟', 'Ready to ride?')}</span>
      <h2 class="h-xl" data-split>${L('احجز مشوارك *اليوم*', 'Book your ride *today*')}</h2>
      ${bookLink(L('احجز عبر mhryd.com', 'Book at mhryd.com'), 'btn primary mag', 'data-r')}
    </div></section>`;
  },
  fleet() {
    return `
    <section class="ph"><div class="wrap">
      <span class="eyebrow" data-r>${L('الأسطول', 'The fleet')}</span>
      <h1 class="h-xl" data-split>${L('اختر *مركبتك*', 'Choose your *ride*')}</h1>
      <p class="lead" data-r>${L('فئات فاخرة تناسب كل مشوار — من الرحلات التنفيذية إلى المجموعات الكبيرة.', 'Premium categories for every journey — from executive transfers to larger groups.')}</p>
    </div></section>
    <section><div class="wrap cards">${CARS.map((c, i) => `
      <article class="card" data-r style="--d:${i * .1}s" data-tilt>
        <a href="#fleet-${c.id}" class="card-img" data-cursor="view" data-label="${L('عرض', 'View')}"><img src="${c.img}" alt="${c.name}" loading="lazy"></a>
        <div class="card-b"><span class="tag">${L(c.tag[0], c.tag[1])}</span><h3>${nm(c.name)}</h3>
          <div class="chips"><span>${L('ركاب', 'Seats')}: <bdi dir="ltr">${c.seats}</bdi></span><span>${L(c.type[0], c.type[1])}</span></div>
          <div class="card-a">${bookLink(L('احجز', 'Book'), 'pill fill')}<a class="pill" href="#fleet-${c.id}">${L('التفاصيل', 'Details')}</a></div>
        </div></article>`).join('')}</div></section>`;
  },
  car(id) {
    const c = CARS.find(x => x.id === id); if (!c) return pages.fleet();
    const others = CARS.filter(x => x.id !== id);
    return `
    <div class="wrap det">
      <div class="stage" data-r="scale"><div class="glow"></div><img src="${c.img}" alt="${c.name}" id="detImg"></div>
      <div>
        <span class="eyebrow" data-r>${L(c.tag[0], c.tag[1])}</span>
        <h1>${nm(c.name)}</h1>
        <p class="lead" data-r>${L(c.desc[0], c.desc[1])}</p>
        <div class="spec" data-r><div><small>${L('الركاب', 'Seats')}</small><b><bdi dir="ltr">${c.seats}</bdi></b></div><div><small>${L('الأمتعة', 'Luggage')}</small><b>${L(c.bags[0], c.bags[1])}</b></div><div><small>${L('الفئة', 'Class')}</small><b>${L(c.type[0], c.type[1])}</b></div></div>
        <ul class="feat" data-r>${c.feats.map(f => `<li>${L(f[0], f[1])}</li>`).join('')}</ul>
        <div style="display:flex;gap:12px;flex-wrap:wrap" data-r>${bookLink(L('احجز عبر mhryd.com', 'Book at mhryd.com'))}${ctaBtn(L('كل الأسطول', 'Full fleet'), '#fleet', 'ghost')}</div>
        <p class="note" data-r>${L('المواصفات تقريبية وقد تختلف حسب الفئة المتوفرة.', 'Specifications are approximate and may vary by available trim.')}</p>
      </div>
    </div>
    <section class="sec" style="padding-top:20px"><div class="wrap">
      <div class="sec-head"><h2 class="h-lg" data-split>${L('مركبات أخرى', 'More vehicles')}</h2></div>
      <div class="cards c3">${others.map(o => `
        <article class="card" data-r data-tilt><a href="#fleet-${o.id}" class="card-img" data-cursor="view" data-label="${L('عرض', 'View')}"><img src="${o.img}" alt="${o.name}" loading="lazy"></a>
        <div class="card-b"><span class="tag">${L(o.tag[0], o.tag[1])}</span><h3>${nm(o.name)}</h3><div class="card-a">${bookLink(L('احجز', 'Book'), 'pill fill')}<a class="pill" href="#fleet-${o.id}">${L('التفاصيل', 'Details')}</a></div></div></article>`).join('')}</div>
    </div></section>`;
  },
  services() {
    return `
    <section class="ph"><div class="wrap">
      <span class="eyebrow" data-r>${L('الخدمات', 'Services')}</span>
      <h1 class="h-xl" data-split>${L('خدمات *تناسبك*', 'Services built *for you*')}</h1>
      <p class="lead" data-r>${L('من مشوار قصير إلى رحلة بين المدن — نخدمك بمستوى واحد من الاحترافية.', 'From a short ride to an intercity trip — one standard of professionalism.')}</p>
    </div></section>
    <section><div class="wrap" style="padding-bottom:90px">${servicesGrid()}</div></section>
    ${eventsSec()}
    <section class="cta"><div class="wrap"><h2 class="h-xl" data-split>${L('جاهز *نبدأ؟*', 'Ready to *start?*')}</h2>${bookLink(L('احجز عبر mhryd.com', 'Book at mhryd.com'), 'btn primary mag', 'data-r')}</div></section>`;
  },
  about() {
    const vals = [['01', ['الدقة في المواعيد', 'Punctuality'], ['وقتك ثمين، ونلتزم بكل موعد.', 'Your time matters; we honour every booking.']], ['02', ['الفخامة والراحة', 'Luxury & comfort'], ['مركبات نظيفة وفاخرة بعناية فائقة.', 'Immaculate, premium vehicles.']], ['03', ['الاحترافية والأمان', 'Professionalism & safety'], ['سائقون محترفون وقيادة آمنة.', 'Professional drivers and safe driving.']]];
    return `
    <section class="ph"><div class="wrap">
      <span class="eyebrow" data-r>${L('من نحن', 'About')}</span>
      <h1 class="h-xl" data-split>${L('أيادٍ *قوية*، رحلة آمنة', 'Mighty *hands*, safe journeys')}</h1>
    </div></section>
    <section><div class="wrap two">
      <div class="logo-big" data-r="scale"><img src="/profile/assets/logo.png" alt="Mighty Hands"></div>
      <div data-r>
        <p>${L('مايتي هاندز شركة متخصصة في خدمات المشاوير وحجز السيارات الفاخرة مع سائقين محترفين. نخدم الأفراد والعائلات والشركات بأسطول مختار بعناية.', 'Mighty Hands specialises in rides and premium car booking with professional drivers, serving individuals, families and companies with a carefully selected fleet.')}</p>
        <p>${L('هدفنا أن تكون كل رحلة تجربة مريحة وموثوقة من لحظة الحجز حتى الوصول.', 'Our goal is for every trip to be comfortable and reliable, from booking to arrival.')}</p>
        <div class="vals" style="margin-top:34px">${vals.map(v => `<div><b>${v[0]}</b><div><h4>${L(v[1][0], v[1][1])}</h4><span>${L(v[2][0], v[2][1])}</span></div></div>`).join('')}</div>
      </div>
    </div></section>`;
  },
  contact() {
    return `
    <section class="ph"><div class="wrap">
      <span class="eyebrow" data-r>${L('تواصل معنا', 'Contact')}</span>
      <h1 class="h-xl" data-split>${L('يسعدنا *خدمتك*', 'Let’s *talk*')}</h1>
    </div></section>
    <section><div class="wrap two">
      <div class="book-card" data-r>
        <small>${L('الحجز', 'Booking')}</small>
        <h2 class="h-lg">${L('الحجز يتم عبر <bdi class="grad-t" dir="ltr">mhryd.com</bdi>', 'Bookings are made at <bdi class="grad-t">mhryd.com</bdi>')}</h2>
        <p>${L('هذا الموقع تعريفي بالشركة. لحجز مشوارك أو سيارتك، تفضّل بزيارة موقع الحجز الرسمي.', 'This site is our company profile. To book a ride or a car, please use our official booking site.')}</p>
        ${bookLink(L('اذهب إلى mhryd.com', 'Go to mhryd.com'))}
      </div>
      <div class="info" data-r style="--d:.15s">
        ${CONFIG.whatsapp ? `<small style="margin-top:0">${L('واتساب (المؤتمرات والفعاليات)', 'WhatsApp (conferences & events)')}</small><a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener" dir="ltr" style="text-align:start">+${CONFIG.whatsapp}</a>` : ''}
        ${CONFIG.phone ? `<small>${L('الجوال', 'Phone')}</small><a href="tel:${CONFIG.phone}" dir="ltr" style="text-align:start">${CONFIG.phone}</a>${CONFIG.phone2 ? `<a href="tel:${CONFIG.phone2}" dir="ltr" style="text-align:start">${CONFIG.phone2}</a>` : ''}` : ''}
        ${CONFIG.email ? `<small>${L('البريد', 'Email')}</small><a href="mailto:${CONFIG.email}">${CONFIG.email}</a>` : ''}
        ${CONFIG.address ? `<small>${L('العنوان', 'Address')}</small><p>${CONFIG.address}</p>` : ''}
        <small>${L('الموقع', 'Website')}</small><a href="${CONFIG.mainSite}" target="_blank" rel="noopener">mhryd.com</a>
      </div>
    </div></section>`;
  }
};
function servicesGrid() {
  return `<div class="svc">${SERVICES.map((s, i) => `<div class="svc-i" data-r style="--d:${(i % 3) * .08}s"><span class="n">0${i + 1}</span>${svgIc(s[0])}<div><h3>${L(s[1][0], s[1][1])}</h3><p>${L(s[2][0], s[2][1])}</p></div></div>`).join('')}</div>`;
}

/* =========================================================
   Router + page transitions
   ========================================================= */
let busy = false, pending = false, firstDone = false;
function currentHTML() {
  const h = (location.hash || '#home').replace(/^#/, '');
  if (h.startsWith('fleet-')) return pages.car(h.slice(6));
  if (h === 'fleet') return pages.fleet();
  if (['services', 'about', 'contact'].includes(h)) return pages[h]();
  return pages.home();
}
function mount() {
  $('#view').innerHTML = currentHTML();
  markNav();
  window.scrollTo(0, 0); sm.cur = sm.tgt = 0;
  initPage();
}
async function route() {
  if (!firstDone) return;
  if (busy) { pending = true; return; }
  busy = true;
  const c = $('#curtain');
  $('#mmenu')?.classList.remove('open'); $('.burger')?.classList.remove('x-on');
  document.body.classList.remove('no-scroll');
  c.className = 'on';
  await sleep(720);
  mount();
  await sleep(120);
  c.className = 'off';
  await sleep(720);
  c.className = '';
  busy = false;
  if (pending) { pending = false; route(); }
}
addEventListener('hashchange', route);

/* =========================================================
   Smooth scroll + frame loop
   ========================================================= */
const sm = { cur: 0, tgt: 0, on: !reduced };
function maxScroll() { return document.documentElement.scrollHeight - innerHeight; }
addEventListener('wheel', e => {
  if (!sm.on || e.ctrlKey || document.body.classList.contains('no-scroll') || busy) return;
  e.preventDefault();
  sm.tgt = clamp(sm.tgt + e.deltaY, 0, maxScroll());
}, { passive: false });
addEventListener('scroll', () => { if (Math.abs(scrollY - sm.cur) > 3) { sm.cur = sm.tgt = scrollY; } }, { passive: true });
addEventListener('resize', () => { sm.tgt = clamp(sm.tgt, 0, maxScroll()); });

let lastY = 0, mx = 0, my = 0, rx = 0, ry = 0, dx = 0, dy = 0;
function frame() {
  if (sm.on) {
    sm.cur += (sm.tgt - sm.cur) * 0.085;
    if (Math.abs(sm.tgt - sm.cur) < 0.1) sm.cur = sm.tgt;
    if (Math.abs(sm.cur - scrollY) > 0.4) scrollTo(0, sm.cur);
  }
  const y = scrollY;
  const hdr = $('#hdr');
  hdr.classList.toggle('solid', y > 40);
  hdr.classList.toggle('hide', y > 500 && y > lastY + 2 && !document.body.classList.contains('no-scroll'));
  if (y < lastY - 2) hdr.classList.remove('hide');
  lastY = y;

  // pinned fleet
  const pin = $('#pin');
  if (pin) {
    const r = pin.getBoundingClientRect(), total = pin.offsetHeight - innerHeight;
    const p = clamp(-r.top / total, 0, 1), n = CARS.length, idx = Math.min(n - 1, Math.floor(p * n));
    if (pin._i !== idx) {
      pin._i = idx;
      $$('.pin-item', pin).forEach((el, i) => el.classList.toggle('act', i === idx));
      $$('.pin-car', pin).forEach((el, i) => { el.classList.toggle('act', i === idx); el.classList.toggle('prev', i < idx); });
      $('#pinNum').textContent = '0' + (idx + 1); const pb = $('#pinBig'); if (pb) pb.textContent = '0' + (idx + 1);
    }
    $('#pinBar').style.transform = `scaleX(${p})`;
  }
  // hero parallax
  const hc = $('#heroCar');
  if (hc && y < innerHeight * 1.2) {
    dx += (mx - dx) * 0.06; dy += (my - dy) * 0.06;
    hc.style.transform = `translate3d(${dx * -18}px,${y * 0.07 + dy * -10}px,0)`;
    
  }
  const di = $('#detImg');
  if (di) di.style.transform = `translate3d(${dx * -14}px,${dy * -8}px,0)`;
  if (di) { dx += (mx - dx) * 0.06; dy += (my - dy) * 0.06; }

  fxTick();
  // cursor
  if (fine) {
    rx += (mx2 - rx) * 0.18; ry += (my2 - ry) * 0.18;
    $('.cursor-dot').style.transform = `translate(${mx2}px,${my2}px)`;
    $('.cursor-ring').style.transform = `translate(${rx}px,${ry}px)`;
  }
  requestAnimationFrame(frame);
}
let mx2 = -100, my2 = -100;
addEventListener('mousemove', e => {
  mx2 = e.clientX; my2 = e.clientY;
  mx = (e.clientX / innerWidth - .5) * 2; my = (e.clientY / innerHeight - .5) * 2;
  const t = e.target.closest && e.target.closest('.mag');
  if (t) {
    const b = t.getBoundingClientRect();
    t.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .25}px,${(e.clientY - b.top - b.height / 2) * .35}px)`;
    t._m = true;
  }
  const tl = e.target.closest && e.target.closest('[data-tilt]');
  if (tl) {
    const b = tl.getBoundingClientRect(); tl.style.setProperty('--mx', (e.clientX - b.left) + 'px'); tl.style.setProperty('--my', (e.clientY - b.top) + 'px');
    const px = (e.clientX - b.left) / b.width - .5, py = (e.clientY - b.top) / b.height - .5;
    tl.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg)`;
  }
});
addEventListener('mouseover', e => {
  const ring = $('.cursor-ring'); if (!ring) return;
  const v = e.target.closest('[data-cursor=view]');
  const h = e.target.closest('a,button,.pill,.btn,input,textarea,select,[data-tilt]');
  ring.classList.toggle('view', !!v);
  ring.classList.toggle('hover', !!h && !v);
  if (v) $('span', ring).textContent = v.dataset.label || '';
});
addEventListener('mouseout', e => {
  const m = e.target.closest && e.target.closest('.mag');
  if (m && !m.contains(e.relatedTarget)) { m.style.transform = ''; }
  const tl = e.target.closest && e.target.closest('[data-tilt]');
  if (tl && !tl.contains(e.relatedTarget)) tl.style.transform = '';
});


/* gold dust particles in the hero */
let fxP = null;
function fxTick() {
  const c = $('.fx'); if (!c || reduced) return;
  if (scrollY > innerHeight * 1.1) return;
  const w = c.clientWidth, h = c.clientHeight;
  if (c.width !== w || c.height !== h) { c.width = w; c.height = h; fxP = null; }
  const g = c.getContext('2d');
  if (!fxP) fxP = Array.from({ length: Math.round(w / 22) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + .4, v: Math.random() * .25 + .08, a: Math.random() * 6.28, s: Math.random() * .02 + .005 }));
  g.clearRect(0, 0, w, h);
  for (const p of fxP) {
    p.y -= p.v; p.x += Math.sin(p.a) * .15; p.a += p.s;
    if (p.y < -4) { p.y = h + 4; p.x = Math.random() * w; }
    const al = (Math.sin(p.a * 3) * .5 + .5) * .55 + .08;
    g.beginPath(); g.fillStyle = `rgba(247,${150 + (p.r * 30 | 0)},60,${al})`; g.shadowColor = 'rgba(247,147,30,.9)'; g.shadowBlur = 8; g.arc(p.x, p.y, p.r, 0, 6.28); g.fill();
  }
}

/* =========================================================
   Page init: split text, reveal, counters
   ========================================================= */
function splitWords(el) {
  const raw = el.textContent.trim();
  el.setAttribute('aria-label', raw.replace(/\*/g, ''));
  if (lang === 'ar') {
    // Arabic: never split into per-word boxes (it breaks shaping/spacing); reveal the whole line block instead
    const html = raw.replace(/\*(\S+)\*|\*(\S+)/g, (m, a1, a2) => `<span class="grad-t">${a1 || a2}</span>`);
    el.innerHTML = `<span class="ln-mask"><span class="ln-in">${html}</span></span>`;
    return;
  }
  const words = raw.split(/\s+/);
  el.innerHTML = words.map((w, i) => {
    const g = w.startsWith('*'); const t = w.replace(/\*/g, '');
    return `<span class="sw" aria-hidden="true"><span style="--i:${i}"${g ? ' class="grad-t"' : ''}>${t}</span></span>`;
  }).join('<span class="sw-sp"></span>');
}
let io;
function initPage() {
  $$('[data-split]').forEach(splitWords);
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    $$('[data-count]', e.target).forEach(countUp);
    if (e.target.dataset.count) countUp(e.target);
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('[data-r],[data-split],.step,.hero-car').forEach(el => io.observe(el));
  // keep stat counters reactive
  $$('[data-count]').forEach(el => io.observe(el));
  const hero = $('.hero-car'); if (hero) { /* entrance triggers via observer */ }
}
function countUp(el) {
  if (el._c) return; el._c = 1;
  const to = +el.dataset.count, t0 = performance.now(), d = 1600;
  (function s(t) {
    const p = clamp((t - t0) / d, 0, 1), e = 1 - Math.pow(1 - p, 4);
    el.textContent = String(Math.round(to * e)).padStart(2, '0');
    if (p < 1) requestAnimationFrame(s);
  })(t0);
}

/* =========================================================
   Events
   ========================================================= */
document.addEventListener('click', e => {
  if (e.target.closest('#themeBtn')) { toggleTheme(); return; }
  if (e.target.closest('#langBtn') || e.target.closest('#langBtn2')) { toggleLang(); return; }
  if (e.target.closest('#burger')) { $('#mmenu').classList.toggle('open'); document.body.classList.toggle('no-scroll', $('#mmenu').classList.contains('open')); return; }
  const mma = e.target.closest('#mmenu a'); if (mma) { $('#mmenu').classList.remove('open'); document.body.classList.remove('no-scroll'); return; }
  const hc = e.target.closest('#heroCar'); if (hc) { location.hash = hc.dataset.href; return; }
});
function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('mh-theme', next); } catch (e) { /* بدون حفظ */ }
}
function toggleLang() {
  lang = lang === 'ar' ? 'en' : 'ar';
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  renderHeader(); renderFooter(); $('#view').innerHTML = currentHTML(); initPage()
}

/* =========================================================
   Boot
   ========================================================= */
history.scrollRestoration = 'manual';
loadRemote().then(boot);
function boot() {
renderHeader(); renderFooter();
$('#view').innerHTML = currentHTML();
requestAnimationFrame(frame);
(async () => {
  await sleep(reduced ? 200 : 2000);
  $('#loader').classList.add('out');
  document.body.classList.remove('is-loading');
  firstDone = true;
  await sleep(250);
  initPage();
})();
}
