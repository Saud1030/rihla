/**
 * The Kingdom's outline (Natural Earth data, public domain) whole from the first moment (a page can arrive at any time), with a light
 * running along the border, the cities the company serves lighting up, and another light travelling the road between them. Decorative: hidden from screen readers.
 */
const OUTLINE =
  "M325 278L321 279L317 279L312 280L306 281L302 281L295 282L290 283L284 284L279 285L274 285L268 288L263 290L258 293L253 298L249 303L247 305L245 308L242 314L239 317L234 317L230 312L225 312L222 312L217 312L212 311L207 311L202 309L197 308L193 308L189 309L186 309L182 309L179 310L174 310L171 307L167 307L165 310L164 313L163 318L165 321L162 324L157 328L156 325L156 322L153 319L152 316L149 312L148 308L144 304L138 300L134 292L132 289L129 284L128 281L127 276L123 269L121 266L118 262L115 259L108 254L104 253L101 251L99 249L97 244L93 240L90 233L91 229L90 226L88 222L88 219L89 216L90 212L89 208L88 204L86 202L84 199L83 194L80 189L78 186L75 182L72 179L68 176L65 174L61 174L59 171L58 168L55 163L56 161L56 157L54 154L50 147L47 145L46 142L43 137L38 127L35 124L31 118L29 114L26 110L23 104L18 98L12 96L8 97L9 93L11 88L11 84L14 70L18 71L21 72L26 72L31 73L34 74L38 70L42 67L44 64L46 60L50 59L55 58L60 57L62 54L63 50L67 47L66 43L63 39L60 35L58 33L53 28L51 25L55 24L61 22L66 21L72 19L77 17L84 15L87 14L91 12L95 12L101 13L107 14L113 16L121 20L125 22L130 25L135 29L139 31L144 34L148 37L153 42L159 46L163 50L169 55L175 60L181 65L186 69L192 74L199 74L207 75L215 76L222 76L226 76L229 76L234 77L242 78L244 81L245 86L250 87L253 87L257 87L261 87L262 91L264 96L267 99L268 103L269 106L272 108L276 113L278 115L284 120L289 123L292 126L289 129L292 131L292 138L290 140L292 145L294 148L297 151L299 158L301 161L304 164L306 168L309 169L312 168L315 169L313 173L316 174L318 177L320 181L322 183L324 186L326 188L328 191L330 194L332 196L334 199L336 201L339 202L344 202L347 203L351 203L355 204L359 204L363 205L367 205L371 206L374 206L379 207L382 207L386 210L389 215L391 218L391 222L390 226L389 230L387 235L386 239L385 243L383 248L382 252L381 256L378 259L375 261L372 262L369 263L365 264L362 265L359 266L356 267L353 268L350 270L346 271L343 272L340 273L337 274L334 275L331 276L328 277Z";

const CITIES = [
  { ar: "الدمام", en: "Dammam", x: 290.6, y: 131, dx: 0, dy: -12 },
  { ar: "الرياض", en: "Riyadh", x: 228.3, y: 165.6, dx: 0, dy: -12 },
  { ar: "مكة", en: "Makkah", x: 103.2, y: 230.9, dx: 26, dy: 14 },
  { ar: "جدة", en: "Jeddah", x: 91.2, y: 228.6, dx: -27, dy: 6 },
  { ar: "المدينة", en: "Madinah", x: 99.2, y: 170.5, dx: 37, dy: 5 },
  { ar: "العلا", en: "AlUla", x: 68.4, y: 127.2, dx: 26, dy: 0 },
];
/* the drive: Dammam, Riyadh, Makkah, Jeddah, Madinah, AlUla */
const ROAD = "M290.6 131Q262 140 228.3 165.6Q160 190 103.2 230.9L91.2 228.6Q82 200 99.2 170.5Q78 150 68.4 127.2";

export function KingdomMap() {
  return (
    <svg viewBox="0 0 400 340" className="kingdom" fill="none" aria-hidden data-testid="kingdom-map">
      <path d={OUTLINE} className="k-land" />
      <path d={OUTLINE} className="k-border" />
      <path d={OUTLINE} pathLength={1} className="k-shine" />
      <path d={ROAD} className="k-road" />
      <circle r="5" className="k-light" style={{ offsetPath: `path("${ROAD}")` }} />
      {CITIES.map((c, i) => (
        <g key={c.en}>
          <circle cx={c.x} cy={c.y} r="4" className="k-ring" style={{ animationDelay: `${i * 0.35}s` }} />
          <circle cx={c.x} cy={c.y} r="3.4" className="k-city" />
          <text x={c.x + c.dx} y={c.y + c.dy} textAnchor="middle" className="k-name k-ar">
            {c.ar}
          </text>
          <text x={c.x + c.dx} y={c.y + c.dy} textAnchor="middle" className="k-name k-en">
            {c.en}
          </text>
        </g>
      ))}
    </svg>
  );
}
