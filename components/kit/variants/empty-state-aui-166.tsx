"use client";

import { useRef, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui166-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui166-chip { from { opacity: 0; transform: scale(.92) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui166 * { animation: none !important; transition: none !important } }`;

export interface ActiveFilter {
  id: string;
  /** The field, e.g. "Status". */
  label: string;
  /** The value, e.g. "Overdue". */
  value: string;
}

export interface FilteredEmptyStateProps {
  /** The filters that hide everything. Each one gets a remove button. */
  filters?: ActiveFilter[];
  /** A text search in play, shown as its own chip. */
  query?: string;
  /** What the list holds, plural, e.g. "invoices". */
  noun?: string;
  /** How many items the filters hide, e.g. 48. */
  hiddenCount?: number;
  onRemove?: (id: string) => void;
  onClearQuery?: () => void;
  onClearAll?: () => void;
  /** Wider filters that would return results, e.g. "Last 90 days". */
  suggestions?: { label: string; count?: number; onClick: () => void }[];
  /** Overrides the title. */
  title?: ReactNode;
  className?: string;
}

const X = () => (
  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
    <path d="m5 5 14 14" />
    <path d="M19 5 5 19" />
  </svg>
);

const SAMPLE: ActiveFilter[] = [
  { id: "status", label: "Status", value: "Overdue" },
  { id: "client", label: "Client", value: "Astabyte Studio" },
  { id: "date", label: "Issued", value: "Last 7 days" },
];

/**
 * aui-166 · The empty state for a list where filters hide everything. It shows the filters as chips you can
 * drop one at a time, says how much they hide and offers wider filters that do have results.
 */
export function FilteredEmptyState({
  filters = SAMPLE,
  query,
  noun = "invoices",
  hiddenCount,
  onRemove,
  onClearQuery,
  onClearAll,
  suggestions,
  title,
  className,
}: FilteredEmptyStateProps) {
  const chips = useRef<HTMLDivElement>(null);
  const count = filters.length + (query ? 1 : 0);

  // After a chip goes, move focus to its neighbour so keyboard users don't land on the page body.
  const removeAt = (i: number, fn?: () => void) => {
    fn?.();
    window.setTimeout(() => {
      const left = chips.current?.querySelectorAll<HTMLButtonElement>("button[data-chip]");
      if (left && left.length) left[Math.min(i, left.length - 1)].focus();
    }, 0);
  };

  return (
    <div role="status" className={cx("aui166 flex flex-col items-center px-5 py-12 text-center sm:px-6", className)}>
      <style href="asta-aui166" precedence="asta">{CSS}</style>
      <span aria-hidden className="relative grid h-12 w-12 place-items-center rounded-[12px] bg-paper text-ink-2 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_8px_20px_-10px_color-mix(in_srgb,var(--color-ink)_25%,transparent)] before:absolute before:-inset-2 before:-z-[1] before:rounded-[16px] before:bg-paper-2 before:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]" style={{ animation: `aui166-in .5s ${EASE} both` }}>
        <svg viewBox="0 0 16 16" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 3.5h11l-4.2 5v4l-2.6 1.2V8.5Z" />
        </svg>
      </span>
      <h3 className="mt-6 text-balance text-[16px] font-medium tracking-[-0.015em] text-ink" style={{ animation: `aui166-in .5s ${EASE} 60ms both` }}>
        {title ?? `No ${noun} match ${count === 1 ? "this filter" : "these filters"}`}
      </h3>
      <p className="mt-1.5 max-w-[40ch] text-pretty text-[13.5px] leading-relaxed text-mute" style={{ animation: `aui166-in .5s ${EASE} 110ms both` }}>
        {hiddenCount ? `${hiddenCount.toLocaleString("en-US")} ${noun} are hidden. Remove a filter to widen the view.` : `Remove a filter to widen the view.`}
      </p>

      {count > 0 && (
        <div ref={chips} role="list" aria-label="Active filters" className="mt-5 flex max-w-[520px] flex-wrap justify-center gap-1.5">
          {query && (
            <span role="listitem" className="inline-flex h-7 items-center gap-1 rounded-[8px] bg-paper pl-2.5 pr-1 text-[12.5px] shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" style={{ animation: `aui166-chip .35s ${EASE} both` }}>
              <span className="text-mute">Search</span>
              <span className="max-w-[16ch] truncate font-medium text-ink">“{query}”</span>
              <button
                type="button"
                data-chip
                aria-label={`Clear search “${query}”`}
                onClick={() => removeAt(0, onClearQuery)}
                className="grid h-5 w-5 place-items-center rounded-[5px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-[0.9] focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <X />
              </button>
            </span>
          )}
          {filters.map((f, i) => (
            <span
              key={f.id}
              role="listitem"
              className="inline-flex h-7 items-center gap-1 rounded-[8px] bg-paper pl-2.5 pr-1 text-[12.5px] shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
              style={{ animation: `aui166-chip .35s ${EASE} ${(i + 1) * 40}ms both` }}
            >
              <span className="text-mute">{f.label}</span>
              <span className="max-w-[18ch] truncate font-medium text-ink">{f.value}</span>
              <button
                type="button"
                data-chip
                aria-label={`Remove filter ${f.label}: ${f.value}`}
                onClick={() => removeAt(i + (query ? 1 : 0), () => onRemove?.(f.id))}
                className="grid h-5 w-5 place-items-center rounded-[5px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-[0.9] focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <X />
              </button>
            </span>
          ))}
        </div>
      )}

      {onClearAll && count > 1 && (
        <Button variant="solid" size="sm" onClick={onClearAll} className="mt-5">
          Clear all filters
        </Button>
      )}

      {suggestions && suggestions.length > 0 && (
        <div className="mt-7 w-full max-w-[420px]">
          <p className="flex items-center gap-3 text-[12px] text-mute">
            <span aria-hidden className="h-px flex-1 bg-line" />
            Try a wider view
            <span aria-hidden className="h-px flex-1 bg-line" />
          </p>
          <ul className="mt-3 flex flex-wrap justify-center gap-1.5">
            {suggestions.map((s) => (
              <li key={s.label}>
                <button
                  type="button"
                  onClick={s.onClick}
                  className="group/s inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] px-2.5 text-[12.5px] font-medium text-brand outline-none transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  {s.label}
                  {s.count !== undefined && <span className="rounded-[5px] bg-paper px-1 text-[11px] tabular-nums text-ink-2">{s.count}</span>}
                  <span aria-hidden className="transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-hover/s:translate-x-0.5">→</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default FilteredEmptyState;
