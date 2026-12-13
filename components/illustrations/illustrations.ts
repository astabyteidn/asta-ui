// Spot illustrations for /illustrations and the blog cards (same slug as the post). Each one is a single SVG string:
// loose ink lines over watercolor washes. Lines take `color`, --ill-wash sets the wash colour (default blue) and
// --ill-paper the colour of shapes that hide the wash behind them (default white): set it to your background.

export interface Illustration {
  slug: string;
  title: string;
  description: string;
  svg: string;
}

const W = 400;
const H = 300;

/**
 * One SVG: washes under the lines. Each wash goes through a watercolor filter (ragged edge, pigment blotches, a darker
 * rim where it dries). Lines go through a small wobble so they read as drawn by hand. Order, back to front: washes,
 * paper (shapes that hide the wash behind them, wobbled like the lines), washes on that paper, lines. Ids are per
 * slug, so many can share one page.
 */
type Layers = { wash: string; paper?: string; top?: string; ink: string };

function art(slug: string, { wash, paper = "", top = "", ink }: Layers, seed = 3) {
  const id = `ill-${slug}`;
  // perf-ok: a copied SVG must carry its own styles
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="ill" role="img"><defs><style>
.ill{--w:var(--ill-wash,#2f54eb)}
.ill .w{fill:var(--w);opacity:var(--ill-wash-1,.62)}.ill .w2{fill:var(--w);opacity:var(--ill-wash-2,.32)}.ill .wi{fill:currentColor;opacity:.18}
.ill .p{fill:var(--ill-paper,#fff)}
.ill .k{fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}.ill .t{stroke-width:1.8}.ill .b{stroke-width:3.4}
.ill .d{fill:currentColor}.ill .ds{stroke-dasharray:3 8}.ill .dl{stroke-dasharray:7 7}
</style>
<filter id="${id}-w" x="-15%" y="-15%" width="130%" height="130%">
<feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="${seed}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="11" xChannelSelector="R" yChannelSelector="G" result="d0"/>
<feGaussianBlur in="d0" stdDeviation=".8" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="${seed + 5}" result="p"/>
<feColorMatrix in="p" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0 0 0 -.15" result="pa"/>
<feComposite in="d" in2="pa" operator="in" result="dp"/>
<feComposite in="d" in2="dp" operator="arithmetic" k2=".5" k3=".5" result="body"/>
<feMorphology in="d" operator="erode" radius="1.6" result="e"/>
<feComposite in="d" in2="e" operator="out" result="rim"/>
<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="${seed + 9}" result="g"/>
<feColorMatrix in="g" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -.8 1.32" result="ga"/>
<feMerge result="m"><feMergeNode in="body"/><feMergeNode in="rim"/><feMergeNode in="rim"/></feMerge>
<feComposite in="m" in2="ga" operator="in"/>
</filter>
<filter id="${id}-k" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="1" seed="${seed + 2}" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
</filter>
</defs><g filter="url(#${id}-w)">${wash}</g>${paper && `<g filter="url(#${id}-k)">${paper}</g>`}${top && `<g filter="url(#${id}-w)">${top}</g>`}<g filter="url(#${id}-k)">${ink}</g></svg>`;
}

/** A soft round blob around a centre, for washes. Wobbly on purpose. */
function blob(cx: number, cy: number, rx: number, ry: number, cls = "w", tilt = 0) {
  const pts: string[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + tilt;
    const k = 1 + 0.09 * Math.sin(i * 2.7 + cx) + 0.05 * Math.cos(i * 1.9 + cy);
    pts.push(`${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`);
  }
  // Closed Catmull-Rom through the points, as cubic Béziers.
  const P = pts.map((p) => p.split(",").map(Number));
  let d = `M${P[0][0]},${P[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0]},${p2[1]}`;
  }
  return `<path class="${cls}" d="${d}Z"/>`;
}

const LIST: Illustration[] = [
  {
    slug: "easing",
    title: "Easing curve",
    description: "A ball rolls down a curve that starts fast and settles.",
    svg: art("easing", {
      wash: blob(150, 170, 95, 70, "w2", 0.3) + blob(250, 120, 70, 60, "w"),
      ink: `<path class="k b" d="M52 248 C 150 244 175 110 342 70"/>
<path class="k t" d="M52 262 H 350 M60 255 v 14 M130 255 v 14 M200 255 v 14 M270 255 v 14 M340 255 v 14"/>
<circle class="k" cx="250" cy="96" r="20"/><path class="k t" d="M238 92 q 6 -8 14 -6"/>
<path class="k t" d="M205 128 q -14 8 -28 22 M186 112 q -16 8 -30 20"/>`,
    }),
  },
  {
    slug: "duration-and-distance",
    title: "Stopwatch and plane",
    description: "A stopwatch and a paper plane on a long dotted trail.",
    svg: art("duration-and-distance", {
      wash: blob(142, 182, 64, 60, "w", 0.4) + blob(302, 98, 56, 40, "w2", 0.8),
      ink: `<circle class="k b" cx="135" cy="175" r="62"/>
<rect class="k" x="124" y="98" width="22" height="13" rx="3"/><path class="k" d="M135 111 v 2 M178 126 l 9 -9"/>
<path class="k t" d="M135 121 v 9 M189 175 h -9 M135 229 v -9 M81 175 h 9"/>
<path class="k" d="M135 175 L 160 148"/><circle class="d" cx="135" cy="175" r="4.5"/>
<path class="k" d="M262 100 L 348 68 L 310 128 Z M348 68 L 296 106 L 310 128 M296 106 L 292 124 L 303 117"/>
<path class="k t ds" d="M200 146 C 222 140 236 116 256 106"/>`,
    }, 5),
  },
  {
    slug: "springs",
    title: "Spring",
    description: "A coil that stretches, then pulls a weight back to rest.",
    svg: art("springs", {
      wash: blob(200, 205, 78, 52, "w") + blob(145, 120, 60, 70, "w2", 1.1) + blob(270, 110, 40, 36, "w2"),
      ink: `<path class="k b" d="M120 50 H 280"/>
<path class="k t" d="M130 50 l -10 -14 M160 50 l -10 -14 M190 50 l -10 -14 M220 50 l -10 -14 M250 50 l -10 -14 M280 50 l -10 -14"/>
<path class="k" d="M200 50 v 14 c 40 4 40 14 0 16 c -40 2 -40 12 0 16 c 40 4 40 14 0 16 c -40 2 -40 12 0 16 c 40 4 40 14 0 16 v 14"/>
<rect class="k b" x="152" y="174" width="96" height="62" rx="12"/><path class="k t" d="M172 196 h 30 M172 212 h 52"/>
<path class="k t" d="M290 120 v 40 M282 152 l 8 10 8 -10 M110 120 v 40 M102 128 l 8 -10 8 10"/>`,
    }, 7),
  },
  {
    slug: "stagger",
    title: "Falling dominoes",
    description: "A row of tiles that fall one after the other.",
    svg: art("stagger", {
      wash: blob(196, 200, 150, 46, "w2", 0.2) + blob(150, 176, 52, 56, "w", 0.7),
      ink:
        `<path class="k t" d="M44 236 H 356"/><path class="k t" d="M120 128 q 14 -10 28 -2 M166 132 q 12 -8 24 -2"/>` +
        [44, 32, 20, 9, 2, 0]
          .map((a, i) => {
            const x = 66 + i * 46;
            return `<g transform="rotate(${a} ${x + 22} 236)"><rect class="k" x="${x}" y="162" width="22" height="74" rx="4"/><path class="k t" d="M${x + 5} 199 h 12"/><circle class="d" cx="${x + 11}" cy="180" r="3"/><circle class="d" cx="${x + 11}" cy="218" r="3"/></g>`;
          })
          .join(""),
    }, 13),
  },
  {
    slug: "flip",
    title: "Card swap",
    description: "A card leaves one slot and lands in another.",
    svg: art("flip", {
      wash: blob(136, 96, 66, 48, "w2") + blob(266, 206, 72, 50, "w", 0.6),
      paper: `<rect class="p" x="140" y="108" width="110" height="80" rx="10" transform="rotate(-8 195 148)"/>`,
      top: `<path class="w" d="M152 120 h 40 v 30 h -40 Z" transform="rotate(-8 195 148)"/>`,
      ink: `<rect class="k t dl" x="80" y="56" width="110" height="80" rx="10"/><rect class="k t" x="210" y="56" width="110" height="80" rx="10"/>
<rect class="k t" x="80" y="166" width="110" height="80" rx="10"/><rect class="k t dl" x="210" y="166" width="110" height="80" rx="10"/>
<path class="k t" d="M226 78 h 50 M226 94 h 30 M96 188 h 50 M96 204 h 30"/>
<g transform="rotate(-8 195 148)"><rect class="k b" x="140" y="108" width="110" height="80" rx="10"/><rect class="k t" x="152" y="120" width="40" height="30" rx="4"/><path class="k t" d="M152 164 h 70 M152 176 h 44"/></g>
<path class="k" d="M262 112 C 330 118 334 168 304 186 M304 186 l 4 -12 M304 186 l 12 1"/>`,
    }, 17),
  },
  {
    slug: "scroll-driven-animation",
    title: "Scroll progress",
    description: "A phone page that tracks how far you scroll.",
    svg: art("scroll-driven-animation", {
      wash: blob(196, 170, 104, 92, "w2", 0.5),
      paper: `<rect class="p" x="145" y="34" width="112" height="232" rx="20"/>`,
      top: `<path class="w" d="M160 62 h 46 v 8 h -46 Z"/>` + blob(201, 108, 38, 22, "w") + `<path class="w2" d="M162 182 h 76 v 38 h -76 Z"/>`,
      ink: `<rect class="k b" x="145" y="34" width="112" height="232" rx="20"/><path class="k t" d="M186 48 h 30 M160 66 H 240"/>
<rect class="k t" x="162" y="84" width="78" height="50" rx="6"/><path class="k t" d="M162 150 h 70 M162 164 h 52"/>
<rect class="k t" x="162" y="182" width="76" height="38" rx="6"/><path class="k t" d="M248 84 V 250"/><path class="k b" d="M248 118 V 148"/>
<path class="k" d="M302 86 C 320 128 320 170 302 212 M302 212 l -1 -13 M302 212 l 11 -7"/>
<path class="k t" d="M92 112 h 26 M84 132 h 34"/>`,
    }, 19),
  },
  {
    slug: "starting-style",
    title: "Popover",
    description: "A bubble opens out of the button you press.",
    svg: art("starting-style", {
      wash: blob(258, 104, 112, 66, "w2", 0.9) + blob(200, 236, 74, 28, "w"),
      paper: `<path class="p" d="M110 66 h180 a14 14 0 0 1 14 14 v76 a14 14 0 0 1 -14 14 h-76 l -14 20 l -6 -20 h-84 a14 14 0 0 1 -14 -14 v-76 a14 14 0 0 1 14 -14 Z"/>`,
      top: blob(134, 104, 15, 15, "w"),
      ink: `<path class="k b" d="M110 66 h180 a14 14 0 0 1 14 14 v76 a14 14 0 0 1 -14 14 h-76 l -14 20 l -6 -20 h-84 a14 14 0 0 1 -14 -14 v-76 a14 14 0 0 1 14 -14 Z"/>
<circle class="k" cx="134" cy="104" r="15"/><path class="k t" d="M162 98 h 104 M162 114 h 70 M120 144 h 160"/>
<rect class="k b" x="140" y="216" width="120" height="40" rx="10"/><path class="k" d="M170 236 h 60"/>
<path class="k t" d="M84 62 l -14 -12 M78 104 h -18 M316 62 l 14 -12 M322 104 h 18"/>`,
    }, 23),
  },
  {
    slug: "view-transitions",
    title: "Shared element",
    description: "A small photo grows into the page it opens.",
    svg: art("view-transitions", {
      wash: blob(108, 154, 80, 70, "w2", 0.3),
      paper: `<rect class="p" x="214" y="60" width="150" height="180" rx="12"/>`,
      top: blob(81, 141, 22, 16, "w") + blob(289, 135, 58, 40, "w", 0.5),
      ink: `<rect class="k" x="46" y="96" width="124" height="112" rx="10"/><path class="k t" d="M46 114 H 170"/>
<rect class="k t" x="58" y="124" width="46" height="34" rx="4"/><rect class="k t" x="112" y="124" width="46" height="34" rx="4"/>
<rect class="k t" x="58" y="166" width="46" height="34" rx="4"/><rect class="k t" x="112" y="166" width="46" height="34" rx="4"/>
<rect class="k b" x="214" y="60" width="150" height="180" rx="12"/><path class="k t" d="M214 80 H 364"/>
<rect class="k t" x="228" y="92" width="122" height="86" rx="6"/><path class="k t" d="M228 196 h 90 M228 212 h 60"/>
<path class="k t ds" d="M84 120 C 100 44 176 40 220 88"/><path class="k" d="M220 88 l -3 -12 M220 88 l -12 -2"/>`,
    }, 29),
  },
  {
    slug: "fluid-type",
    title: "Fluid type",
    description: "Letters that grow with the screen, between a floor and a ceiling.",
    svg: art("fluid-type", {
      wash: blob(160, 160, 92, 80, "w") + blob(282, 176, 52, 46, "w2", 0.6),
      ink: `<path class="k b" d="M92 232 L 158 70 L 224 232 M118 172 H 198"/>
<circle class="k" cx="282" cy="200" r="30"/><path class="k" d="M312 172 V 232"/>
<path class="k t" d="M60 262 H 350 M60 254 v 16 M350 254 v 16"/><circle class="d" cx="250" cy="262" r="6"/>
<path class="k t" d="M44 70 h 16 M44 232 h 16 M52 70 v 162"/>`,
    }, 11),
  },
  {
    slug: "container-queries",
    title: "Container card",
    description: "One card that stacks in a narrow box and sits in a row in a wide one.",
    svg: art("container-queries", {
      wash: blob(106, 152, 66, 100, "w2") + blob(276, 152, 104, 66, "w2", 0.4) + blob(106, 100, 30, 24, "w") + blob(236, 152, 28, 38, "w"),
      ink: `<rect class="k t dl" x="54" y="54" width="104" height="196" rx="12"/><rect class="k" x="66" y="66" width="80" height="172" rx="8"/>
<rect class="k t" x="74" y="74" width="64" height="52" rx="4"/><path class="k t" d="M74 142 h 58 M74 156 h 40"/><rect class="k t" x="74" y="208" width="40" height="18" rx="5"/>
<rect class="k t dl" x="186" y="92" width="178" height="120" rx="12"/><rect class="k" x="198" y="104" width="154" height="96" rx="8"/>
<rect class="k t" x="206" y="112" width="60" height="80" rx="4"/><path class="k t" d="M278 124 h 62 M278 140 h 44"/><rect class="k t" x="278" y="170" width="40" height="18" rx="5"/>
<path class="k t" d="M54 268 H 158 M54 262 v 12 M158 262 v 12 M186 232 H 364 M186 226 v 12 M364 226 v 12"/>`,
    }, 31),
  },
  {
    slug: "has-selector",
    title: "Checked parent",
    description: "A box that lights up when the box inside it is ticked.",
    svg: art("has-selector", {
      wash: blob(200, 150, 128, 108, "w2", 0.3) + blob(138, 150, 18, 18, "w"),
      paper: `<path class="p" d="M262 160 v 34 l 9 -8 l 6 14 l 7 -3 l -6 -14 l 12 0 Z"/>`,
      ink: `<rect class="k b" x="104" y="58" width="192" height="184" rx="14"/>
<rect class="k" x="126" y="84" width="24" height="24" rx="6"/><path class="k t" d="M166 96 h 100"/>
<rect class="k" x="126" y="138" width="24" height="24" rx="6"/><path class="k" d="M131 150 l 6 6 l 11 -13"/><path class="k t" d="M166 150 h 72"/>
<rect class="k" x="126" y="192" width="24" height="24" rx="6"/><path class="k t" d="M166 204 h 88"/>
<path class="k t" d="M262 160 v 34 l 9 -8 l 6 14 l 7 -3 l -6 -14 l 12 0 Z"/>
<path class="k t" d="M84 52 l -12 -10 M316 52 l 12 -10 M84 248 l -12 10 M316 248 l 12 10"/>`,
    }, 37),
  },
  {
    slug: "smooth-on-phones",
    title: "Smooth phone",
    description: "A phone with the gauge near the top: every frame on time.",
    svg: art("smooth-on-phones", {
      wash: blob(200, 150, 84, 112, "w2", 0.2),
      paper: `<rect class="p" x="150" y="34" width="100" height="232" rx="20"/>`,
      top: blob(200, 134, 30, 20, "w"),
      ink: `<rect class="k b" x="150" y="34" width="100" height="232" rx="20"/><path class="k t" d="M186 48 h 28 M186 252 h 28"/>
<path class="k" d="M164 150 A 36 36 0 0 1 236 150"/><path class="k t" d="M170 130 l 6 4 M200 116 v 7 M230 130 l -6 4"/>
<path class="k b" d="M200 150 L 224 128"/><circle class="d" cx="200" cy="150" r="4.5"/>
<path class="k t" d="M168 196 C 182 182 194 210 208 196 S 230 184 234 196 M168 218 h 46"/>
<path class="k t" d="M96 112 h 36 M84 140 h 48 M100 168 h 32 M276 112 h 22 M276 140 h 34"/>`,
    }, 41),
  },
  {
    slug: "button-and-touch-target-sizes",
    title: "Tap target",
    description: "A finger on a button, with the area it really needs to hit.",
    svg: art("button-and-touch-target-sizes", {
      wash: blob(190, 151, 84, 64, "w2") + blob(190, 151, 66, 22, "w", 0.2),
      paper: `<path class="p" d="M285 300 L 216 185 A 18 18 0 0 1 247 166 L 320 288 Z"/>`,
      ink: `<rect class="k b" x="120" y="128" width="140" height="46" rx="10"/><path class="k" d="M156 151 h 50"/>
<circle class="k t ds" cx="190" cy="151" r="74"/><path class="k t" d="M190 70 v 10 M190 222 v 10 M109 151 h 10 M261 151 h 10"/>
<path class="k b" d="M285 300 L 216 185 A 18 18 0 0 1 247 166 L 320 288"/><path class="k t" d="M224 182 C 226 174 236 170 242 174 M244 232 q 10 -2 18 -10"/>
<path class="k t" d="M204 148 a 22 22 0 0 1 8 -16 M196 140 a 32 32 0 0 1 12 -22"/>`,
    }, 43),
  },
  {
    slug: "hierarchy-in-dense-ui",
    title: "Dense list",
    description: "A full page with one clear heading and one row that stands out.",
    svg: art("hierarchy-in-dense-ui", {
      wash: blob(176, 108, 104, 78, "w2") + `<path class="w" d="M108 158 h 184 v 20 h -184 Z"/>`,
      paper: `<circle class="p" cx="290" cy="204" r="34"/>`,
      top: blob(290, 204, 24, 12, "w"),
      ink:
        `<rect class="k" x="96" y="44" width="208" height="212" rx="14"/><path class="k" style="stroke-width:7" d="M120 78 h 110"/><path class="k t" d="M120 100 h 70"/>` +
        [128, 148, 168, 188, 208, 228].map((y) => `<path class="k t" d="M120 ${y} h ${y === 168 ? 96 : 120} M268 ${y} h 14"/>`).join("") +
        `<circle class="k b" cx="290" cy="204" r="34"/><path class="k b" d="M268 204 h 44"/><path class="k" style="stroke-width:7" d="M315 229 l 28 28"/>`,
    }, 47),
  },
  {
    slug: "empty-loading-error-states",
    title: "Three states",
    description: "Empty, loading and error, side by side.",
    svg: art("empty-loading-error-states", {
      wash: blob(90, 144, 50, 58, "w2") + blob(200, 144, 50, 58, "w2", 0.5) + blob(310, 144, 50, 58, "w", 1),
      ink: `<rect class="k" x="46" y="92" width="88" height="104" rx="12"/><rect class="k" x="156" y="92" width="88" height="104" rx="12"/><rect class="k" x="266" y="92" width="88" height="104" rx="12"/>
<path class="k t" d="M62 150 l 12 -22 h 32 l 12 22 v 22 h -56 Z M62 150 h 16 l 4 8 h 16 l 4 -8 h 16"/>
<circle class="k t" cx="200" cy="144" r="24" style="opacity:.4"/><path class="k b" d="M200 120 A 24 24 0 0 1 224 144"/>
<path class="k" d="M310 120 L 334 164 H 286 Z"/><path class="k" d="M310 134 v 14"/><circle class="d" cx="310" cy="156" r="2.6"/>
<path class="k t" d="M64 218 h 52 M174 218 h 52 M284 218 h 52"/>`,
    }, 53),
  },
];

export const ILLUSTRATIONS = LIST.map((i) => ({ ...i, svg: i.svg.replace('role="img"', `role="img" aria-label="${i.title}"`) }));
