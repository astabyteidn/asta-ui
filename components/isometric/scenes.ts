// Animated isometric line-art scenes for /isometric. Each scene is one SVG string that carries its own style block, so a
// pasted copy animates anywhere. Lines take `color`. Set --iso-paper (the ground) and --iso-accent (the brand) to theme it.

/** Pixels per grid unit, and the horizontal stretch of the 30° projection. */
const U = 20;
const C = Math.cos(Math.PI / 6);
const PAD = 18;

type P = [number, number, number];
type XY = [number, number];
type Box = { x: number; y: number; z?: number; w: number; d: number; h: number };
type Kind = "move" | "pop" | "fade" | "shut" | "travel";

export interface IsoScene {
  slug: string;
  title: string;
  description: string;
  svg: string;
}

const r1 = (n: number) => Math.round(n * 10) / 10 || 0;

// Longhands only: a shorthand here would reset animation-name for every other scene pasted into the same page.
// One loop: things arrive in order, hold together, then fade out together so the restart never snaps.
const KEYS: Record<Kind, (n: string, s: number) => string> = {
  move: (n, s) => `@keyframes ${n}{0%,${s}%{opacity:0;transform:translate(var(--x,0px),var(--y,-14px))}${s + 12}%,88%{opacity:1;transform:none}96%,100%{opacity:0;transform:none}}`,
  pop: (n, s) => `@keyframes ${n}{0%,${s}%{opacity:0;transform:scale(.9)}${s + 10}%,88%{opacity:1;transform:none}96%,100%{opacity:0;transform:none}}`,
  fade: (n, s) => `@keyframes ${n}{0%,${s}%{opacity:0}${s + 12}%,88%{opacity:1}96%,100%{opacity:0}}`,
  shut: (n, s) => `@keyframes ${n}{0%{opacity:0;transform:translate(var(--x,0px),var(--y,-8px))}6%,${s}%{opacity:1;transform:translate(var(--x,0px),var(--y,-8px))}${s + 10}%,88%{opacity:1;transform:none}96%,100%{opacity:0;transform:none}}`,
  travel: (n, s) => `@keyframes ${n}{0%,${s}%{opacity:0;transform:none}${s + 3}%,${s + 11}%{opacity:1}${s + 14}%,100%{opacity:0;transform:translate(var(--x),var(--y))}}`,
};

const BASE = `.iso{--p:var(--iso-paper,#fff);--a:var(--iso-accent,#2f54eb)}
.iso .e{stroke:currentColor;stroke-width:1.2;stroke-linejoin:round;stroke-linecap:round}
.iso .n{fill:none}.iso .f{stroke-opacity:.45}.iso .as{stroke:var(--a)}
.iso .g{fill:none;stroke:currentColor;stroke-opacity:.14}
.iso .t{fill:color-mix(in srgb,currentColor var(--iso-t,3%),var(--p))}
.iso .l{fill:color-mix(in srgb,currentColor var(--iso-l,11%),var(--p))}
.iso .r{fill:color-mix(in srgb,currentColor var(--iso-r,20%),var(--p))}
.iso .at{fill:var(--a)}.iso .al{fill:color-mix(in srgb,var(--a) 78%,#000)}.iso .ar{fill:color-mix(in srgb,var(--a) 60%,#000)}
.iso .m{animation-duration:var(--iso-loop,7s);animation-timing-function:cubic-bezier(.16,1,.3,1);animation-iteration-count:infinite;animation-fill-mode:both}
.iso .pop{transform-box:fill-box;transform-origin:center}
.iso .blink{animation:iso-blink 1.8s cubic-bezier(.16,1,.3,1) var(--b,0s) infinite both}
@keyframes iso-blink{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){.iso *{animation:none!important}.iso .tr{opacity:0}}`;

/** Collects SVG for one scene and keeps its bounds, so the viewBox frames whatever was drawn. */
class Draw {
  private x0 = Infinity;
  private y0 = Infinity;
  private x1 = -Infinity;
  private y1 = -Infinity;
  private keys = new Map<string, string>();
  constructor(readonly slug: string) {}

  xy(X: number, Y: number): XY {
    this.x0 = Math.min(this.x0, X);
    this.y0 = Math.min(this.y0, Y);
    this.x1 = Math.max(this.x1, X);
    this.y1 = Math.max(this.y1, Y);
    return [r1(X), r1(Y)];
  }
  /** x runs right and down, y runs left and down, z runs up. */
  at([x, y, z]: P) {
    return this.xy((x - y) * C * U, ((x + y) / 2 - z) * U);
  }
  private list(ps: P[]) {
    return ps.map((p) => this.at(p).join(",")).join(" ");
  }
  poly(ps: P[], cls: string, extra = "") {
    return `<polygon class="${cls}" points="${this.list(ps)}"${extra}/>`;
  }
  line(ps: P[], cls = "e n", extra = "") {
    return `<polyline class="${cls}" points="${this.list(ps)}"${extra}/>`;
  }
  /** A polyline already in screen space, for arrowheads. */
  flat(ps: XY[], cls = "e n", extra = "") {
    return `<polyline class="${cls}" points="${ps.map(([X, Y]) => this.xy(X, Y).join(",")).join(" ")}"${extra}/>`;
  }
  /** Hatched shadow on a flat surface. */
  shade(ps: P[]) {
    return `<polygon fill="url(#iso-h-${this.slug})" points="${this.list(ps)}"/>`;
  }
  floor(w: number, d: number) {
    const ls = [...Array.from({ length: w + 1 }, (_, i) => [[i, 0, 0], [i, d, 0]] as P[]), ...Array.from({ length: d + 1 }, (_, j) => [[0, j, 0], [w, j, 0]] as P[])];
    return `<g class="g">${ls.map((l) => `<polyline points="${this.list(l)}"/>`).join("")}</g>`;
  }
  /** A block. Only the three faces you can see: front-left, front-right, top. */
  box({ x, y, z = 0, w, d, h }: Box, accent = false) {
    const t = z + h;
    const k = accent ? "a" : "";
    return (
      this.poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]], `e ${k}l`) +
      this.poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]], `e ${k}r`) +
      this.poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]], `e ${k}t`)
    );
  }
  /** Points on a circle of radius r around c, in the plane spanned by unit axes u and v. */
  ring(c: P, u: P, v: P, r: number, n = 32): P[] {
    return Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const [cu, sv] = [Math.cos(a) * r, Math.sin(a) * r];
      return [c[0] + u[0] * cu + v[0] * sv, c[1] + u[1] * cu + v[1] * sv, c[2] + u[2] * cu + v[2] * sv] as P;
    });
  }
  /** A coin standing on the floor plane: the side band, then the top ellipse. */
  coin(cx: number, cy: number, z: number, r: number, h: number, accent = false) {
    const [X, Yb] = this.at([cx, cy, z]);
    const Yt = r1(Yb - h * U);
    const rx = r1(Math.SQRT2 * r * C * U);
    const ry = r1(Math.SQRT1_2 * r * U);
    this.xy(X - rx, Yt - ry);
    this.xy(X + rx, Yb + ry);
    const k = accent ? "a" : "";
    return (
      `<path class="e ${k}l" d="M${r1(X - rx)},${Yt}V${Yb}A${rx},${ry} 0 0 0 ${r1(X + rx)},${Yb}V${Yt}A${rx},${ry} 0 0 1 ${r1(X - rx)},${Yt}Z"/>` +
      `<ellipse class="e ${k}t" cx="${X}" cy="${Yt}" rx="${rx}" ry="${ry}"/>`
    );
  }
  /** Wrap part of the scene in a loop that starts at `start` percent of the cycle. */
  m(kind: Kind, start: number, body: string, to?: XY) {
    const name = `iso-${kind}-${start}`;
    this.keys.set(name, KEYS[kind](name, start));
    const style = to ? ` style="--x:${r1(to[0])}px;--y:${r1(to[1])}px"` : "";
    const extra = kind === "pop" ? " pop" : kind === "travel" ? " tr" : "";
    return `<g class="m${extra} ${name}"${style}>${body}</g>`;
  }
  svg(title: string, body: string) {
    const x = Math.floor(this.x0 - PAD);
    const y = Math.floor(this.y0 - PAD);
    const w = Math.ceil(this.x1 + PAD) - x;
    const h = Math.ceil(this.y1 + PAD) - y;
    const motion = [...this.keys].map(([n, k]) => `.iso .${n}{animation-name:${n}}${k}`).join("\n");
    const hatch = `<pattern id="iso-h-${this.slug}" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V4" stroke="currentColor" stroke-opacity=".5" stroke-width="1.1"/></pattern>`;
    return (
      `<svg xmlns="http://www.w3.org/2000/svg" class="iso" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" fill="none" role="img" aria-label="${title}">` +
      `<style>\n${BASE}\n${motion}\n</style><defs>${hatch}</defs>${body}</svg>` // perf-ok: a copied SVG must carry its own keyframes
    );
  }
}

/** Screen offset of a move along the floor: dx units along x, dy along y. */
const along = (dx: number, dy: number): XY => [(dx - dy) * C * U, ((dx + dy) / 2) * U];

/** A flat rectangle at height z, and upright ones on the front-left (y) and front-right (x) planes. */
const flat = (x0: number, y0: number, x1: number, y1: number, z = 0): P[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
const onY = (y: number, x0: number, x1: number, z0: number, z1: number): P[] => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];

function layers(d: Draw) {
  const slab = (i: number) => {
    const z = i;
    const top = z + 0.45;
    const grid =
      i === 2
        ? d.line([[3, 1, top], [3, 5, top]], "e n f") + d.line([[1, 3, top], [5, 3, top]], "e n f")
        : "";
    return d.m("move", 6 + i * 10, d.box({ x: 1, y: 1, z, w: 4, d: 4, h: 0.45 }, i === 2) + grid);
  };
  const posts = [[1, 5], [5, 5], [5, 1]].flatMap(([x, y]) => [0, 1].map((i) => d.line([[x, y, i + 0.45], [x, y, i + 1]], "e n f", ' stroke-dasharray="2 3"')));
  return (
    d.floor(6, 6) +
    d.m("fade", 6, d.shade([[1.8, 1, 0], [5.8, 1, 0], [5.8, 5, 0], [1.8, 5, 0]])) +
    slab(0) +
    slab(1) +
    slab(2) +
    d.m("fade", 40, posts.join(""))
  );
}

function server(d: Draw) {
  const face = 3;
  const bays = [0, 1, 2, 3];
  const lines = [1, 2, 3].map((z) => d.line([[1.5, face, z], [3.7, face, z]])).join("");
  const vents = bays.map((i) => d.line([[1.8, face, i + 0.5], [2.6, face, i + 0.5]], "e n f")).join("");
  const leds = bays
    .map((i) => `<g class="blink" style="--b:${[0, 0.6, 1.1, 0.3][i]}s">${d.poly([[3.2, face, i + 0.42], [3.45, face, i + 0.42], [3.45, face, i + 0.58], [3.2, face, i + 0.58]], "at")}</g>`)
    .join("");
  const drawer = d.box({ x: 1.65, y: face, z: 2.1, w: 1.3, d: 1, h: 0.8 }) + d.line([[2.05, face + 1, 2.5], [2.55, face + 1, 2.5]]);
  return (
    d.floor(6, 5) +
    d.shade([[3.7, 1, 0], [5, 1, 0], [5, 3, 0], [3.7, 3, 0]]) +
    d.box({ x: 1.5, y: 1, w: 2.2, d: 2, h: 4 }) +
    lines +
    vents +
    leds +
    d.m("move", 18, drawer, along(0, -1))
  );
}

function payment(d: Draw) {
  const top = 0.5;
  const keys = [0, 1, 2].flatMap((c) =>
    [0, 1].map((r) => {
      const x = 1.9 + c * 0.65;
      const y = 3.3 + r * 0.6;
      return d.poly([[x, y, top], [x + 0.5, y, top], [x + 0.5, y + 0.45, top], [x, y + 0.45, top]], "e n f");
    }),
  );
  const screen: P[] = [[1.8, 1.5, top], [3.8, 1.5, top], [3.8, 2.8, top], [1.8, 2.8, top]];
  const card: Box = { x: 4.7, y: 1.5, z: 1, w: 1.4, d: 2.1, h: 0.08 };
  return (
    d.floor(7, 6) +
    d.shade([[4.1, 1.2, 0], [4.9, 1.2, 0], [4.9, 4.6, 0], [4.1, 4.6, 0]]) +
    d.box({ x: 1.5, y: 1.2, w: 2.6, d: 3.4, h: top }) +
    d.poly(screen, "e n") +
    keys.join("") +
    d.m("fade", 34, d.poly(screen, "e at")) +
    d.m("pop", 42, d.line([[2.51, 2.44, top], [3.06, 2.59, top], [2.74, 1.62, top]], "e n", ' stroke-width="2"')) +
    d.m("fade", 8, d.shade([[5.1, 1.5, 0], [6.5, 1.5, 0], [6.5, 3.6, 0], [5.1, 3.6, 0]])) +
    d.m("move", 8, d.box(card, true) + d.line([[4.95, 1.5, 1.08], [4.95, 3.6, 1.08]], "e n f"), along(1.2, 0))
  );
}

function parcels(d: Draw) {
  const belt = 0.45;
  const rollers = [1, 2, 3, 4, 5, 6, 7].map((x) => d.line([[x, 1.6, belt], [x, 3.4, belt]], "e n f")).join("");
  const parcel = (b: Box, s: number, label = false) => {
    const t = belt + b.h;
    const mid = b.y + b.d / 2;
    const body =
      d.shade([[b.x + b.w, b.y, belt], [b.x + b.w + 0.45, b.y, belt], [b.x + b.w + 0.45, b.y + b.d, belt], [b.x + b.w, b.y + b.d, belt]]) +
      d.box({ ...b, z: belt }) +
      d.line([[b.x, mid, t], [b.x + b.w, mid, t], [b.x + b.w, mid, t - 0.35]]);
    const tag = label ? d.m("pop", 46, d.poly([[b.x + 0.25, b.y + 0.2, t], [b.x + 0.85, b.y + 0.2, t], [b.x + 0.85, b.y + 0.5, t], [b.x + 0.25, b.y + 0.5, t]], "e at")) : "";
    return d.m("move", s, body, along(-1.4, 0)) + tag;
  };
  return (
    d.floor(8, 5) +
    d.shade([[7.5, 1.6, 0], [8, 1.6, 0], [8, 3.4, 0], [7.5, 3.4, 0]]) +
    d.box({ x: 0.5, y: 1.6, w: 7, d: 1.8, h: belt }) +
    rollers +
    parcel({ x: 1, y: 1.85, w: 1.3, d: 1.3, h: 1 }, 4) +
    parcel({ x: 3.1, y: 1.8, w: 1.5, d: 1.4, h: 1.25 }, 16, true) +
    parcel({ x: 5.4, y: 1.9, w: 1.2, d: 1.2, h: 0.9 }, 28)
  );
}

function coins(d: Draw) {
  const R = 0.62;
  const H = 0.24;
  const stacks = [
    [1.5, 2.4, 2],
    [3, 2.4, 4],
    [4.5, 2.4, 6],
  ];
  let k = 0;
  const body = stacks
    .map(([x, y, n], si) => {
      const shadow = d.shade(d.ring([x + 0.5, y, 0], [1, 0, 0], [0, 1, 0], R, 28));
      const stack = Array.from({ length: n }, (_, i) => d.m("move", 4 + 5 * k++, d.coin(x, y, i * H, R, H, si === 2 && i === n - 1))).join("");
      return shadow + stack;
    })
    .join("");
  return d.floor(6, 5) + body;
}

function chart(d: Draw) {
  const plate = 0.25;
  const cols = [0.9, 1.5, 2.2, 3.1].map((h, i) => ({ x: 0.9 + i * 1.4, y: 1.25, w: 0.9, d: 0.9, h }));
  const bars = cols
    .map((b, i) =>
      d.m(
        "move",
        4 + i * 10,
        d.shade([[b.x + b.w, b.y, plate], [b.x + b.w + 0.4, b.y, plate], [b.x + b.w + 0.4, b.y + b.d, plate], [b.x + b.w, b.y + b.d, plate]]) + d.box({ ...b, z: plate }, i === 3),
        [0, 12],
      ),
    )
    .join("");
  const path = cols.map((b) => d.at([b.x + b.w / 2, b.y + b.d / 2, plate + b.h + 0.6]));
  const [a, b] = path.slice(-2);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head: XY[] = [-0.55, 0, 0.55].map((o, i) => (i === 1 ? b : [b[0] - 8 * Math.cos(ang + o), b[1] - 8 * Math.sin(ang + o)]));
  const arrow = d.flat(path, "e n as", ' stroke-width="1.6"') + d.flat(head, "e n as", ' stroke-width="1.6"');
  return d.floor(7, 4) + d.box({ x: 0.4, y: 0.6, w: 6.2, d: 2.2, h: plate }) + bars + d.m("fade", 46, arrow);
}

function vault(d: Draw) {
  const face = 4.4;
  const side = 4.4;
  const arc = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI - (i / 12) * Math.PI;
    return [2.9 + 0.3 * Math.cos(a), face, 2.05 + 0.3 * Math.sin(a)] as P;
  });
  const shackle = d.line([[2.6, face, 1.75], ...arc, [3.2, face, 1.75]], "e n", ' stroke-width="2.6"');
  const led = `<g class="blink">${d.poly([[3.65, face, 2.2], [3.9, face, 2.2], [3.9, face, 2.4], [3.65, face, 2.4]], "at")}</g>`;
  return (
    d.floor(6, 6) +
    d.shade([[side, 1.4, 0], [5.6, 1.4, 0], [5.6, face, 0], [side, face, 0]]) +
    d.box({ x: 1.4, y: 1.4, w: 3, d: 3, h: 3 }) +
    d.poly([[1.7, face, 0.3], [4.1, face, 0.3], [4.1, face, 2.7], [1.7, face, 2.7]], "e n f") +
    d.poly(d.ring([side, 2.9, 1.5], [0, 1, 0], [0, 0, 1], 0.6), "e n") +
    d.poly(d.ring([side, 2.9, 1.5], [0, 1, 0], [0, 0, 1], 0.25), "e n f") +
    d.m("shut", 14, shackle) +
    d.poly([[2.4, face, 0.8], [3.4, face, 0.8], [3.4, face, 1.75], [2.4, face, 1.75]], "e al") +
    d.line([[2.9, face, 1.1], [2.9, face, 1.4]], "e n", ' stroke-width="2"') +
    d.m("pop", 30, led)
  );
}

type Route = { from: P; to: P; node: { x: number; y: number }; dir: XY; cube: { x: number; y: number }; s: number };

function network(d: Draw) {
  const routes: Route[] = [
    { from: [3.5, 3, 0], to: [3.5, 1.3, 0], node: { x: 3, y: 0.3 }, dir: along(0, -1.4), cube: { x: 3.35, y: 2.7 }, s: 16 },
    { from: [3, 3.5, 0], to: [1.3, 3.5, 0], node: { x: 0.3, y: 3 }, dir: along(-1.4, 0), cube: { x: 2.7, y: 3.35 }, s: 22 },
    { from: [4, 3.5, 0], to: [5.7, 3.5, 0], node: { x: 5.7, y: 3 }, dir: along(1.4, 0), cube: { x: 4, y: 3.35 }, s: 4 },
    { from: [3.5, 4, 0], to: [3.5, 5.7, 0], node: { x: 3, y: 5.7 }, dir: along(0, 1.4), cube: { x: 3.35, y: 4 }, s: 10 },
  ];
  const wires = routes.map((r) => d.line([r.from, r.to], "e n f", ' stroke-dasharray="3 3"')).join("");
  const route = (r: Route) => {
    const packets = [r.s, r.s + 30].map((s) => d.m("travel", s, d.box({ ...r.cube, w: 0.3, d: 0.3, h: 0.3 }, true), r.dir)).join("");
    const n = { ...r.node, w: 1, d: 1, h: 0.8 };
    const lamp = d.m("pop", r.s + 12, d.poly([[n.x + 0.25, n.y + 0.25, n.h], [n.x + 0.75, n.y + 0.25, n.h], [n.x + 0.75, n.y + 0.75, n.h], [n.x + 0.25, n.y + 0.75, n.h]], "e at"));
    return { packets, node: d.box(n) + lamp };
  };
  const [back1, back2, front1, front2] = routes.map(route);
  return (
    d.floor(7, 7) +
    wires +
    d.shade([[4, 3, 0], [4.6, 3, 0], [4.6, 4, 0], [4, 4, 0]]) +
    back1.packets +
    back2.packets +
    back1.node +
    back2.node +
    d.box({ x: 3, y: 3, w: 1, d: 1, h: 1.3 }, true) +
    front1.packets +
    front2.packets +
    front1.node +
    front2.node
  );
}

function cash(d: Draw) {
  const [W, D, H, n] = [3.4, 1.6, 0.14, 6];
  const [x0, y0] = [1.3, 1.7];
  const note = (i: number) => {
    const x = x0 + (i % 2 ? 0.08 : -0.06);
    const t = (i + 1) * H;
    return d.m(
      "move",
      4 + i * 5,
      d.box({ x, y: y0, z: i * H, w: W, d: D, h: H }) +
        d.poly(flat(x + 0.18, y0 + 0.16, x + W - 0.18, y0 + D - 0.16, t), "e n f") +
        d.poly(d.ring([x + W - 1, y0 + D / 2, t], [1, 0, 0], [0, 1, 0], 0.42, 24), "e n f"),
    );
  };
  const top = n * H;
  const xm = x0 + W / 2;
  const band = d.poly(flat(xm - 0.25, y0 - 0.02, xm + 0.25, y0 + D + 0.02, top), "e at") + d.poly(onY(y0 + D + 0.02, xm - 0.25, xm + 0.25, 0, top), "e al");
  return (
    d.floor(6, 5) +
    d.m("fade", 4, d.shade(flat(x0 + W, y0, x0 + W + 0.5, y0 + D))) +
    Array.from({ length: n }, (_, i) => note(i)).join("") +
    d.m("pop", 40, band)
  );
}

function wallet(d: Draw) {
  const [x, w, h] = [1, 3.6, 2.2];
  // Paper and card stand inside the pocket: the back and left wall go first, the right and front wall after.
  const sheet = (x0: number, y: number, z: number, sw: number, sh: number, s: number, accent: boolean, mark: string) =>
    d.m("move", s, d.box({ x: x0, y, z, w: sw, d: 0.06, h: sh }, accent) + mark, [0, 16]);
  const note = (x0: number, y: number, z: number, s: number) =>
    sheet(x0, y, z, 2.9, 1.9, s, false, d.poly(d.ring([x0 + 2.1, y + 0.06, z + 1.45], [1, 0, 0], [0, 0, 1], 0.3, 24), "e n f"));
  const card = sheet(1.8, 2.6, 1.0, 2, 1.6, 26, true, d.poly(onY(2.66, 2.1, 2.45, 2.25, 2.45), "e n"));
  return (
    d.floor(6, 5) +
    d.shade(flat(x + w, 2, x + w + 0.8, 3.05)) +
    d.box({ x, y: 2, w, d: 0.2, h: h + 0.1 }) +
    d.box({ x, y: 2.2, w: 0.2, d: 0.6, h }) +
    note(1.3, 2.3, 1.05, 6) +
    note(1.55, 2.45, 0.9, 16) +
    card +
    d.box({ x: x + w - 0.2, y: 2.2, w: 0.2, d: 0.6, h }) +
    d.box({ x, y: 2.8, w, d: 0.25, h }) +
    d.line([[x + 0.25, 3.05, h - 0.25], [x + w - 0.25, 3.05, h - 0.25]], "e n f", ' stroke-dasharray="2 3"')
  );
}

function transfer(d: Draw) {
  const [y, w, dd, t] = [1.2, 1.5, 2.8, 0.16];
  const check = ([X, Y]: XY) => d.flat([[X - 9, Y - 2], [X - 3, Y + 4], [X + 9, Y - 7]], "e n", ' stroke-width="2.2"');
  const phone = (x: number, screen: string) => d.box({ x, y, w, d: dd, h: t }) + d.poly(flat(x + 0.14, y + 0.3, x + w - 0.14, y + dd - 0.3, t), "e n f") + screen;
  const from = phone(
    0.8,
    d.line([[1.15, y + 0.8, t], [1.8, y + 0.8, t]], "e n", ' stroke-width="1.8"') + d.line([[1.15, y + 1.2, t], [1.95, y + 1.2, t]], "e n f") + d.poly(flat(1.1, y + 2, 2, y + 2.35, t), "e at"),
  );
  const to = phone(
    4.8,
    d.m("fade", 18, d.poly(flat(4.94, y + 0.3, 6.16, y + dd - 0.3, t), "e at")) +
      d.m("pop", 26, check(d.at([5.55, y + dd / 2, t]))),
  );
  const coins = [6, 20, 34].map((s) => d.m("travel", s, d.coin(2.15, 2.6, 0.55, 0.36, 0.12, true), along(3.2, 0))).join("");
  return d.floor(7, 5) + d.line([[2.3, 2.6, 0], [4.8, 2.6, 0]], "e n f", ' stroke-dasharray="3 3"') + from + to + coins;
}

function atm(d: Draw) {
  const F = 3.6;
  const keys = [0, 1, 2].flatMap((c) => [0, 1, 2].map((r) => d.poly(onY(F, 2.75 + c * 0.35, 3.03 + c * 0.35, 1.45 + r * 0.25, 1.65 + r * 0.25), "e n f"))).join("");
  const screen = onY(F, 1.85, 3.95, 2.4, 3.25);
  const note: Box = { x: 2.2, y: F, z: 1.03, w: 1.4, d: 0.85, h: 0.05 };
  return (
    d.floor(6, 5) +
    d.shade(flat(4.3, 1.6, 5.2, 3.6)) +
    d.box({ x: 1.5, y: 1.6, w: 2.8, d: 2, h: 3.6 }) +
    d.box({ x: 1.4, y: 1.5, z: 3.6, w: 3, d: 2.3, h: 0.22 }) +
    d.poly(screen, "e n") +
    d.m("fade", 8, d.poly(screen, "e at")) +
    d.m("fade", 16, d.line([[2.2, F, 2.95], [3.3, F, 2.95]], "e n", ' stroke-width="1.8"') + d.line([[2.2, F, 2.68], [2.9, F, 2.68]])) +
    keys +
    d.line([[1.9, F, 2], [2.45, F, 2]]) +
    `<g class="blink">${d.poly(onY(F, 1.9, 2.08, 2.1, 2.2), "at")}</g>` +
    d.poly(onY(F, 2, 3.8, 1, 1.14), "e r") +
    d.m("move", 28, d.box(note) + d.poly(d.ring([2.9, F + 0.43, 1.08], [1, 0, 0], [0, 1, 0], 0.2, 20), "e n f"), along(0, -0.85))
  );
}

function receipt(d: Draw) {
  const [h, py] = [1.1, 2.52];
  const zt = 3.6;
  const teeth = Array.from({ length: 9 }, (_, i) => [4.05 - (i * 2.1) / 8, py, i % 2 ? zt - 0.12 : zt] as P);
  const paper = d.poly([[1.95, py, 0.7], [4.05, py, 0.7], ...teeth], "e t");
  const row = (z: number, s: number, a: number, b = 0) =>
    d.m("fade", s, d.line([[2.25, py, z], [2.25 + a, py, z]]) + (b ? d.line([[3.75 - b, py, z], [3.75, py, z]]) : ""));
  const lines =
    row(3.25, 16, 0.95) +
    row(3, 20, 0.65, 0.3) +
    row(2.75, 24, 0.8, 0.3) +
    row(2.5, 28, 0.5, 0.3) +
    d.m("fade", 32, d.line([[2.25, py, 2.25], [3.75, py, 2.25]], "e n f", ' stroke-dasharray="2 2"')) +
    d.m("fade", 36, d.line([[2.25, py, 1.95], [2.8, py, 1.95]], "e n", ' stroke-width="2"') + d.line([[3.35, py, 1.95], [3.75, py, 1.95]], "e n", ' stroke-width="2"'));
  const stamp = d.m(
    "pop",
    48,
    d.poly(d.ring([3.35, py, 1.5], [1, 0, 0], [0, 0, 1], 0.3, 28), "e n as", ' stroke-width="1.6"') +
      d.line([[3.2, py, 1.5], [3.31, py, 1.38], [3.52, py, 1.64]], "e n as", ' stroke-width="1.8"'),
  );
  const keys = [0, 1, 2].flatMap((c) => [0, 1].map((r) => d.poly(flat(2 + c * 0.5, 3 + r * 0.42, 2.36 + c * 0.5, 3.3 + r * 0.42, h), "e n f"))).join("");
  return (
    d.floor(6, 5) +
    d.shade(flat(4.6, 1.6, 5.3, 4)) +
    d.box({ x: 1.4, y: 1.6, w: 3.2, d: 1, h }) +
    d.poly(flat(1.8, 2.45, 4.2, 2.6, h), "e r") +
    d.m("move", 4, paper + lines + stamp, [0, 16]) +
    d.box({ x: 1.4, y: 2.6, w: 3.2, d: 1.4, h }) +
    keys
  );
}

function jar(d: Draw) {
  const [cx, cy, R, H] = [3, 2.8, 1.25, 2.1];
  const [X, Yb] = d.at([cx, cy, 0]);
  const Yz = (z: number) => r1(Yb - z * U);
  const Yt = Yz(H);
  const rx = r1(Math.SQRT2 * R * C * U);
  const ry = r1(Math.SQRT1_2 * R * U);
  d.xy(X - rx, Yt - ry);
  d.xy(X + rx, Yb + ry);
  const [L, Rt] = [r1(X - rx), r1(X + rx)];
  // A band between two heights on the front of the glass. Left to right with sweep 0 runs along the front.
  const band = (z0: number, z1: number) => `M${L},${Yz(z1)}V${Yz(z0)}A${rx},${ry} 0 0 0 ${Rt},${Yz(z0)}V${Yz(z1)}A${rx},${ry} 0 0 1 ${L},${Yz(z1)}Z`;
    const back = `<ellipse class="e n f" cx="${X}" cy="${Yb}" rx="${rx}" ry="${ry}"/><path class="e n" d="M${L},${Yt}A${rx},${ry} 0 0 1 ${Rt},${Yt}"/>`;
  const pile: [number, number, number][] = [
    [2.6, 2.4, 0],
    [3.4, 2.4, 0],
    [2.6, 3.2, 0],
    [3.4, 3.2, 0],
    [3, 2.5, 1],
    [3.1, 3.1, 1],
    [2.9, 2.8, 2],
  ];
  const coins = pile.map(([x, y, k], i) => d.m("move", 4 + i * 6, d.coin(x, y, k * 0.13, 0.42, 0.13, i === pile.length - 1), [0, -70])).join("");
  const shine = d.flat([[L + rx * 0.3, Yt + ry + 6], [L + rx * 0.3, Yz(1.5)]], "e n f");
  return (
    d.floor(6, 5) +
    d.shade(d.ring([cx + 0.8, cy, 0], [1, 0, 0], [0, 1, 0], R, 28)) +
    back +
    `<path class="t" fill-opacity=".55" d="${band(0, H)}"/>` +
    coins +
    `<path class="e n" d="${band(0, H)}"/>` +
    `<ellipse class="e n f" cx="${X}" cy="${r1(Yt + 3)}" rx="${r1(rx - 4)}" ry="${r1(ry - 2)}"/>` +
    `<path class="e at" d="${band(0.85, 1.35)}"/>` +
    shine
  );
}

/** A gold bar: a block whose top is smaller than its base. */
function ingot(d: Draw, x: number, y: number, z: number, accent = false) {
  const [w, dd, h, i] = [1.9, 0.9, 0.5, 0.16];
  const t = z + h;
  const k = accent ? "a" : "";
  return (
    d.poly([[x, y + dd, z], [x + w, y + dd, z], [x + w - i, y + dd - i, t], [x + i, y + dd - i, t]], `e ${k}l`) +
    d.poly([[x + w, y, z], [x + w, y + dd, z], [x + w - i, y + dd - i, t], [x + w - i, y + i, t]], `e ${k}r`) +
    d.poly([[x + i, y + i, t], [x + w - i, y + i, t], [x + w - i, y + dd - i, t], [x + i, y + dd - i, t]], `e ${k}t`)
  );
}

function gold(d: Draw) {
  const bars: [number, number, number][] = [
    [1.2, 0, 4],
    [2.2, 0, 11],
    [3.2, 0, 18],
    [1.7, 0.5, 28],
    [2.7, 0.5, 35],
    [2.2, 1, 46],
  ];
  const stack = bars.map(([y, z, s], i) => d.m("move", s, ingot(d, 2, y, z, i === bars.length - 1))).join("");
  const star = ([X, Y]: XY, r: number) => d.flat([[X - r, Y], [X + r, Y]], "e n as", ' stroke-width="1.6"') + d.flat([[X, Y - r], [X, Y + r]], "e n as", ' stroke-width="1.6"');
  return (
    d.floor(6, 6) +
    d.shade(flat(3.9, 1.2, 4.6, 4.1)) +
    stack +
    d.m("pop", 58, star(d.at([3.7, 2.3, 2]), 7)) +
    d.m("pop", 64, star(d.at([2.3, 2.2, 2.1]), 4))
  );
}

function bank(d: Draw) {
  const z0 = 0.55;
  const [x, y, w, dd] = [1.1, 1.2, 4, 3.2];
  const zr = z0 + 2.45;
  const xm = x + w / 2;
  const front = y + dd;
  const roof =
    d.box({ x, y, z: z0 + 2.1, w, d: dd, h: 0.35 }) +
    d.poly([[x, y, zr], [xm, y, zr + 1], [xm, front, zr + 1], [x, front, zr]], "e t") +
    d.poly([[xm, y, zr + 1], [x + w, y, zr], [x + w, front, zr], [xm, front, zr + 1]], "e t") +
    d.poly([[x, front, zr], [x + w, front, zr], [xm, front, zr + 1]], "e l");
  const columns = [1.6, 2.6, 3.6, 4.6].map((cx, i) => d.m("move", 6 + i * 4, d.coin(cx, 4, z0, 0.22, 2.1), [0, 10])).join("");
  return (
    d.floor(6, 5) +
    d.shade(flat(5.4, 1, 6, 4.8)) +
    d.box({ x: 0.8, y: 1, w: 4.6, d: 3.8, h: 0.3 }) +
    d.box({ x: 1, y: 1.2, z: 0.3, w: 4.2, d: 3.4, h: 0.25 }) +
    d.box({ x: 1.3, y: 1.4, z: z0, w: 3.6, d: 2, h: 2.1 }) +
    d.poly(onY(3.4, 2.75, 3.45, z0, z0 + 1.4), "e r") +
    columns +
    d.m("move", 28, roof) +
    d.m("pop", 42, d.poly(d.ring([xm, front, zr + 0.38], [1, 0, 0], [0, 0, 1], 0.26, 24), "e at"))
  );
}

const SCENES: [slug: string, title: string, description: string, draw: (d: Draw) => string][] = [
  ["cash", "Cash stack", "Notes drop onto the stack and a band goes around it.", cash],
  ["coins", "Coin stacks", "Coins drop one by one into three stacks.", coins],
  ["wallet", "Wallet", "Two notes and a card slide up out of the wallet.", wallet],
  ["payment", "Card payment", "A card comes in, the reader lights up and shows a check.", payment],
  ["transfer", "Money transfer", "Coins move from one phone to the other and the payment arrives.", transfer],
  ["atm", "Cash machine", "The screen lights up and a note slides out of the slot.", atm],
  ["receipt", "Receipt", "The receipt prints line by line and gets a paid mark.", receipt],
  ["jar", "Savings jar", "Coins drop into the jar one at a time.", jar],
  ["gold", "Gold bars", "Bars stack into a pyramid and the top one shines.", gold],
  ["bank", "Bank", "The columns go up, the roof lands and the emblem lights up.", bank],
  ["vault", "Vault lock", "The shackle drops shut and the light comes on.", vault],
  ["chart", "Growth chart", "Columns rise from the plate and the trend arrow follows.", chart],
  ["layers", "Layered stack", "Three layers drop into place, one on top of the next.", layers],
  ["server", "Server rack", "The lights blink and a drawer slides out of the rack.", server],
  ["parcels", "Parcels", "Parcels ride the belt in order and a label lands on one.", parcels],
  ["network", "API traffic", "Requests travel from the gateway to each service.", network],
];

export const ISO_SCENES: IsoScene[] = SCENES.map(([slug, title, description, draw]) => {
  const d = new Draw(slug);
  return { slug, title, description, svg: d.svg(title, draw(d)) };
});
