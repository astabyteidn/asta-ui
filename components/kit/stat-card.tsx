"use client";

import { useId, useLayoutEffect, useMemo, useRef } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// The sparkline is uncovered left to right by two opposite slides, so nothing is resized or clipped by hand.
const KEYFRAMES = `@keyframes asta-stat-wipe { from { transform: translateX(-101%) } }
@keyframes asta-stat-unwipe { from { transform: translateX(101%) } }
@keyframes asta-stat-dot { from { opacity: 0; transform: scale(.4) } }
.asta-stat[data-inview="false"] .asta-stat-a { animation-play-state: paused }
@media (prefers-reduced-motion: reduce) { .asta-stat .asta-stat-a { animation: none !important } }`;

const W = 100;
const H = 40;

export interface StatCardProps {
  label: string;
  value: number;
  /** Number format, e.g. `{ style: "currency", currency: "USD", maximumFractionDigits: 0 }`. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  prefix?: string;
  suffix?: string;
  /** Change in percent. Up is blue, down stays neutral. */
  delta?: number;
  /** What the delta compares against, e.g. "vs last week". */
  deltaLabel?: string;
  /** Points for the sparkline, oldest first. */
  data?: number[];
  /** Count-up length in ms. */
  duration?: number;
  className?: string;
}

/** A smooth path through the points (quadratic curves through the midpoints). */
function spark(data: number[]) {
  const min = Math.min(...data);
  const span = Math.max(...data) - min || 1;
  const pts = data.map((v, i) => [(i / Math.max(1, data.length - 1)) * W, H - 6 - ((v - min) / span) * (H - 12)] as const);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const end = pts[pts.length - 1];
  d += ` L${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
  return { line: d, area: `${d} L${end[0].toFixed(1)} ${H} L${pts[0][0].toFixed(1)} ${H} Z`, end };
}

/**
 * A KPI tile: a label, a value that counts up when the card scrolls into view (and from the old value to the
 * new one when it changes), a delta, and a sparkline along the bottom edge that draws itself in each time the
 * numbers change. Up reads blue, down stays neutral. It fits any width.
 */
export function StatCard({ label, value, format, locale = "en-US", prefix = "", suffix = "", delta, deltaLabel, data, duration = 1100, className }: StatCardProps) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const started = useRef(false);
  const grad = useId();
  const fmtKey = JSON.stringify(format ?? {});
  const fmt = useMemo(() => new Intl.NumberFormat(locale, JSON.parse(fmtKey) as Intl.NumberFormatOptions), [locale, fmtKey]);
  const text = `${prefix}${fmt.format(value)}${suffix}`;

  // Count up. Writes straight to the text node, so a frame never re-renders React.
  useLayoutEffect(() => {
    const node = num.current?.firstChild;
    const el = root.current;
    if (!node || !el) return;
    const f = new Intl.NumberFormat(locale, JSON.parse(fmtKey) as Intl.NumberFormatOptions);
    const write = (v: number) => {
      shown.current = v;
      // A whole number counts in whole numbers.
      if (Number.isInteger(value)) v = Math.round(v);
      node.nodeValue = `${prefix}${f.format(v)}${suffix}`;
    };
    let raf = 0;
    const run = (from: number) => {
      if (from === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return write(value);
      const t0 = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / duration);
        write(t < 1 ? from + (value - from) * (1 - Math.pow(1 - t, 4)) : value);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      write(from);
      raf = requestAnimationFrame(tick);
    };

    if (started.current || typeof IntersectionObserver === "undefined") {
      started.current = true;
      el.dataset.inview = "true";
      run(shown.current);
      return () => cancelAnimationFrame(raf);
    }
    // First time: wait until the card is on screen, and start the sparkline with it.
    write(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        started.current = true;
        el.dataset.inview = "true";
        run(0);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, locale, fmtKey, prefix, suffix, duration]);

  const trend = delta ?? (data && data.length > 1 ? data[data.length - 1] - data[0] : 0);
  const up = trend > 0;
  const path = data && data.length > 1 ? spark(data) : null;

  return (
    <div
      ref={root}
      data-inview="false"
      className={cx(
        "asta-stat flex min-w-0 flex-col overflow-hidden rounded-xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]",
        className,
      )}
    >
      <style href="asta-stat-card" precedence="asta">{KEYFRAMES}</style>
      <div className="p-5 pb-4">
        <p className="truncate text-[13px] text-mute">{label}</p>
        <p className="mt-2.5 text-[28px] font-medium leading-none tracking-[-0.04em] text-ink tabular-nums">
          <span ref={num} aria-hidden>
            {text}
          </span>
          <span className="sr-only">{text}</span>
        </p>
        {delta !== undefined && (
          <p className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 whitespace-nowrap text-[12.5px]">
            <span className={cx("inline-flex items-center gap-0.5 font-medium tabular-nums", up ? "text-brand" : "text-ink-2")}>
              <svg viewBox="0 0 24 24" className={cx("h-3 w-3", !up && delta !== 0 && "rotate-180", delta === 0 && "hidden")} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 20V4" />
                <path d="m6 10 6-6 6 6" />
              </svg>
              <span className="sr-only">{up ? "Up" : delta < 0 ? "Down" : "No change"}</span>
              {`${delta > 0 ? "+" : delta < 0 ? "−" : ""}${Math.abs(delta).toFixed(1)}%`}
            </span>
            {deltaLabel && <span className="text-mute">{deltaLabel}</span>}
          </p>
        )}
      </div>
      {path && (
        // pr-3 keeps the end dot off the card's edge.
        <div key={data!.join(",")} className={cx("relative mt-auto h-14 overflow-hidden pr-3", up ? "text-brand" : "text-mute")} aria-hidden>
          <div className="asta-stat-a h-full animate-[asta-stat-wipe_1.1s_cubic-bezier(.16,1,.3,1)_both] overflow-hidden">
            <div className="asta-stat-a relative h-full animate-[asta-stat-unwipe_1.1s_cubic-bezier(.16,1,.3,1)_both]">
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-full w-full">
                <path d={path.area} fill={`url(#${grad})`} />
                <path d={path.line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity="0.18" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </svg>
            </div>
          </div>
          <span
            className="asta-stat-a absolute right-2 h-2 w-2 -translate-y-1/2 animate-[asta-stat-dot_.5s_cubic-bezier(.16,1,.3,1)_.75s_both] rounded-full bg-current shadow-[0_0_0_2px_var(--color-paper)]"
            style={{ top: `${(path.end[1] / H) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default StatCard;
