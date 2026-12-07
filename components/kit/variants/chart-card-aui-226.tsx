"use client";

import { useId, useState, type CSSProperties, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui226-draw { from { stroke-dashoffset: var(--len) } }
@keyframes aui226-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui226 * { animation: none !important; transition: none !important } }`;

export interface BreakdownItem {
  id: string;
  label: string;
  value: number;
  /** A second line in the list, e.g. "312 orders". */
  note?: string;
}

export interface BreakdownDonutCardProps {
  title?: string;
  /** What the total is, under the number, e.g. "Revenue". */
  totalLabel?: string;
  items?: BreakdownItem[];
  /** Formats values, e.g. as currency. */
  format?: (n: number) => string;
  /** Slices past this many are summed into "Other". Default 5. */
  maxSlices?: number;
  /** Controls on the right of the header. */
  actions?: ReactNode;
  /** Shown when there is nothing to break down. */
  empty?: ReactNode;
  className?: string;
}

const SAMPLE: BreakdownItem[] = [
  { id: "web", label: "Web store", value: 48_200_000 },
  { id: "app", label: "Mobile app", value: 31_600_000 },
  { id: "market", label: "Marketplaces", value: 18_900_000 },
  { id: "pos", label: "In person", value: 7_400_000 },
];

// Slice shades: brand first, then ink from dark to light. Each slice also has a rank number and a row in the
// list, so the shade never carries the meaning alone.
const SHADES = [
  "var(--color-brand)",
  "color-mix(in srgb, var(--color-ink) 72%, transparent)",
  "color-mix(in srgb, var(--color-ink) 46%, transparent)",
  "color-mix(in srgb, var(--color-ink) 26%, transparent)",
  "color-mix(in srgb, var(--color-ink) 13%, transparent)",
  "color-mix(in srgb, var(--color-ink) 7%, transparent)",
];

const R = 52;
const C = 2 * Math.PI * R;
const GAP = 1.6;

/**
 * aui-226 · A share-of-total card: a donut with the total in the middle and a ranked list beside it with each
 * part's value, share and a bar. Hover or focus a row and its slice lifts while the others fade.
 */
export function BreakdownDonutCard({
  title = "Revenue by channel",
  totalLabel = "Total",
  items = SAMPLE,
  format = (n) => n.toLocaleString("en-US"),
  maxSlices = 5,
  actions,
  empty,
  className,
}: BreakdownDonutCardProps) {
  const uid = useId();
  const [hover, setHover] = useState<string | null>(null);

  const sorted = [...items].filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
  const slices = sorted.length > maxSlices ? [...sorted.slice(0, maxSlices - 1), { id: "__other", label: "Other", value: sorted.slice(maxSlices - 1).reduce((a, b) => a + b.value, 0), note: `${sorted.length - maxSlices + 1} more` }] : sorted;
  const total = slices.reduce((a, b) => a + b.value, 0);
  // Each slice starts where the ones before it end.
  const starts = slices.map((_, i) => slices.slice(0, i).reduce((a, b) => a + b.value, 0) / (total || 1));
  const arcs = slices.map((s, i) => {
    const share = s.value / (total || 1);
    return { ...s, i, share, len: Math.max(0, share * C - (slices.length > 1 ? GAP : 0)), offset: -starts[i] * C };
  });
  const active = arcs.find((s) => s.id === hover);

  return (
    <section aria-labelledby={`${uid}-t`} className={cx("aui226 flex min-w-0 flex-col gap-5 rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6", className)}>
      <style href="asta-aui226" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
          {total > 0 && <p className="mt-0.5 text-[13px] tabular-nums text-mute">{slices.length} {slices.length === 1 ? "part" : "parts"} · largest {(arcs[0].share * 100).toFixed(0)}%</p>}
        </div>
        {actions}
      </div>

      {total === 0 ? (
        <div className="text-pretty rounded-[10px] bg-paper-2 px-5 py-10 text-center text-[13px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{empty ?? "No sales in this range yet."}</div>
      ) : (
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-7">
          <div className="relative h-[176px] w-[176px] shrink-0">
            <span aria-hidden className="absolute inset-[30px] rounded-full bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" />
            <svg viewBox="0 0 128 128" className="relative h-full w-full -rotate-90" aria-hidden>
              {arcs.map((a) => (
                <circle
                  key={a.id}
                  cx="64"
                  cy="64"
                  r={R}
                  fill="none"
                  strokeWidth={12}
                  strokeLinecap="butt"
                  strokeDasharray={`${a.len} ${C}`}
                  strokeDashoffset={a.offset}
                  className="origin-center transition-[opacity,transform] duration-300"
                  style={
                    {
                      stroke: SHADES[Math.min(a.i, SHADES.length - 1)],
                      opacity: hover && hover !== a.id ? 0.25 : 1,
                      transform: hover === a.id ? "scale(1.04)" : "none",
                      transitionTimingFunction: EASE,
                      "--len": a.len,
                      animation: `aui226-draw .9s ${EASE} ${a.i * 90}ms both`,
                    } as CSSProperties
                  }
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-live="polite">
              <span key={active?.id ?? "total"} className="flex flex-col items-center" style={{ animation: `aui226-in .3s ${EASE} both` }}>
                <span className="max-w-[96px] truncate text-[11.5px] text-mute">{active ? active.label : totalLabel}</span>
                <span className="mt-1 whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{format(active ? active.value : total)}</span>
                {active && <span className="mt-1 text-[11.5px] tabular-nums text-mute">{(active.share * 100).toFixed(1)}%</span>}
              </span>
            </div>
          </div>

          <table className="w-full min-w-0 border-separate border-spacing-0 text-[13px]">
            <caption className="sr-only">
              {title}, total {format(total)}
            </caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Part</th>
                <th scope="col">Value</th>
                <th scope="col">Share</th>
              </tr>
            </thead>
            <tbody>
              {arcs.map((a) => (
                <tr
                  key={a.id}
                  tabIndex={0}
                  onPointerEnter={() => setHover(a.id)}
                  onPointerLeave={() => setHover(null)}
                  onFocus={() => setHover(a.id)}
                  onBlur={() => setHover(null)}
                  className={cx("group outline-none transition-[opacity] duration-200 [&>*]:transition-[background-color] [&>*]:duration-150 hover:[&>*]:bg-paper-2/70 focus-visible:[&>*]:bg-paper-2 [&>*:first-child]:rounded-l-[8px] [&>*:last-child]:rounded-r-[8px]", hover && hover !== a.id && "opacity-50")}
                >
                  <th scope="row" className="py-2.5 pl-2 pr-3 text-left font-normal">
                    <span className="flex items-center gap-2.5">
                      <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-[6px] text-[10.5px] font-medium tabular-nums shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]" style={{ background: SHADES[Math.min(a.i, SHADES.length - 1)], color: a.i === 0 ? "var(--color-on-brand)" : a.i < 2 ? "var(--color-paper)" : "var(--color-ink)" }}>
                        {a.i + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-medium tracking-[-0.005em] text-ink">{a.label}</span>
                        {a.note && <span className="block truncate text-[11.5px] tabular-nums text-mute">{a.note}</span>}
                        <span aria-hidden className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
                          <span className="block h-full origin-left rounded-full bg-[color-mix(in_srgb,var(--color-ink)_22%,transparent)] group-first:bg-brand" style={{ transform: `scaleX(${a.value / slices[0].value})` }} />
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="whitespace-nowrap py-2.5 pr-3 text-right tabular-nums text-ink-2">{format(a.value)}</td>
                  <td className="w-[56px] whitespace-nowrap py-2.5 pr-2 text-right font-medium tabular-nums text-ink">{(a.share * 100).toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default BreakdownDonutCard;
