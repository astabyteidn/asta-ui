"use client";

import type { CSSProperties, ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// One sweep crosses the whole table at once, so every row shimmers in step instead of each bar on its own clock.
const CSS = `
.aui101-sweep { position: absolute; inset: 40px 0 0 0; pointer-events: none; overflow: hidden }
.aui101-sweep::after {
  content: ""; position: absolute; inset-block: 0; left: 0; width: 60%;
  background-image: linear-gradient(100deg, transparent, color-mix(in srgb, var(--color-paper) 75%, transparent) 50%, transparent);
  animation: aui101-sweep 1.8s cubic-bezier(.16,1,.3,1) infinite;
}
@keyframes aui101-sweep { from { transform: translateX(-100%) } to { transform: translateX(260%) } }
@keyframes aui101-row { from { opacity: 0; transform: translateY(4px) } }
@media (prefers-reduced-motion: reduce) { .aui101-sweep::after { animation: none !important; opacity: 0 } .aui101 [data-row] { animation: none !important } }
`;

/** How a cell looks while loading. */
export type SkeletonCell = "text" | "person" | "pill" | "number";

export interface SkeletonColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  skeleton?: SkeletonCell;
  align?: "left" | "right";
  /** CSS width of the column, e.g. "30%" or 120. */
  width?: CSSProperties["width"];
  /** Hide this column below 640px. */
  hideOnMobile?: boolean;
}

export interface TableSkeletonProps<T> {
  columns: SkeletonColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Shows bars shaped like each column's content, in the final layout. */
  loading?: boolean;
  /** Placeholder rows while loading. */
  skeletonRows?: number;
  /** Load error. Shown in the body with a retry button when `onRetry` is set. */
  error?: string | null;
  onRetry?: () => void;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  /** Accessible name, e.g. "Recent invoices". */
  label: string;
  className?: string;
}

// Stable, uneven widths so placeholder rows look like real text, not a barcode.
const WIDTHS = [74, 52, 88, 61, 79, 46, 68];
const bar = "block rounded-full bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)]";

function Placeholder({ kind, seed, align }: { kind: SkeletonCell; seed: number; align?: "left" | "right" }) {
  const w = WIDTHS[seed % WIDTHS.length];
  if (kind === "person")
    return (
      <span className="flex items-center gap-2.5">
        <span className={cx(bar, "h-7 w-7 shrink-0")} />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className={cx(bar, "h-2.5")} style={{ width: `${w}%` }} />
          <span className={cx(bar, "h-2")} style={{ width: `${w - 20}%` }} />
        </span>
      </span>
    );
  if (kind === "pill") return <span className={cx(bar, "h-5 rounded-[6px]")} style={{ width: 56 + (seed % 3) * 10 }} />;
  if (kind === "number") return <span className={cx(bar, "h-2.5", align === "right" && "ml-auto")} style={{ width: 48 + (seed % 4) * 8 }} />;
  return <span className={cx(bar, "h-2.5", align === "right" && "ml-auto")} style={{ width: `${w}%` }} />;
}

/**
 * A table that loads in place. While loading, each column shows bars shaped like its content (a face and two
 * lines, a pill, a short number) and one light sweeps across all rows together. Rows then fade in from the top,
 * a few at a time. Error and empty states keep the header so the page doesn't jump.
 */
export function TableSkeleton<T>({ columns, rows, rowKey, loading, skeletonRows = 5, error, onRetry, empty, label, className }: TableSkeletonProps<T>) {
  const hide = (c: SkeletonColumn<T>) => c.hideOnMobile && "max-sm:hidden";
  const th = "h-10 px-4 text-[12px] font-medium text-mute first:pl-5 last:pr-5";
  const td = "h-[58px] px-4 text-[13.5px] text-ink first:pl-5 last:pr-5";
  const span = columns.length;

  return (
    <div className={cx("aui101 relative w-full overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]", className)}>
      <style href="asta-skeleton-aui-101" precedence="asta">{CSS}</style>
      <table className="w-full table-fixed border-collapse" aria-label={label} aria-busy={loading || undefined}>
        <colgroup>
          {columns.map((c) => (
            <col key={c.key} className={cx(hide(c))} style={{ width: c.width }} />
          ))}
        </colgroup>
        <thead className="border-b border-line bg-paper-2/50">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cx(th, c.align === "right" ? "text-right" : "text-left", hide(c))}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="relative">
          {loading ? (
            Array.from({ length: skeletonRows }, (_, r) => (
              <tr key={r} aria-hidden className="border-b border-line last:border-0">
                {columns.map((c, ci) => (
                  <td key={c.key} className={cx(td, hide(c))}>
                    <Placeholder kind={c.skeleton ?? "text"} seed={r * 3 + ci} align={c.align} />
                  </td>
                ))}
              </tr>
            ))
          ) : error ? (
            <tr>
              <td colSpan={span} className="px-5 py-12 text-center">
                <p role="alert" className="text-[14px] font-medium text-ink">
                  {error}
                </p>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 inline-flex h-8 items-center rounded-md bg-paper px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] outline-none transition-[background-color,transform] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.97]"
                  >
                    Load again
                  </button>
                )}
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={span} className="px-5 py-12 text-center text-[13.5px] text-mute">
                {empty ?? "Nothing here yet."}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={rowKey(row)}
                data-row
                className="border-b border-line transition-[background-color] duration-150 last:border-0 hover:bg-paper-2/50"
                style={{ animation: `aui101-row .45s cubic-bezier(.16,1,.3,1) ${Math.min(i, 8) * 40}ms both` }}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cx(td, c.align === "right" && "text-right tabular-nums", hide(c))}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      {loading && (
        <p role="status" className="sr-only">
          Loading {label.toLowerCase()}
        </p>
      )}
      {loading && <SweepLayer />}
    </div>
  );
}

/** Sits over the table body; only its pseudo-element moves (transform), so it costs nothing per row. */
function SweepLayer() {
  return <span aria-hidden className="aui101-sweep" />;
}

export default TableSkeleton;
