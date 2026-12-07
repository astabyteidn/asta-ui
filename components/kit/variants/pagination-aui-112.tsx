"use client";

import { useId, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface TableFooterPagerProps {
  /** Rows in all. */
  total: number;
  /** 1-based page. Controlled when set. */
  page?: number;
  defaultPage?: number;
  /** Rows per page. Controlled when set. */
  pageSize?: number;
  defaultPageSize?: number;
  /** Choices for rows per page. */
  pageSizes?: number[];
  /** Called with the new page and page size. Changing the size keeps the first visible row on screen. */
  onChange?: (page: number, pageSize: number) => void;
  /** Plural noun for the rows, e.g. "members". */
  itemLabel?: string;
  disabled?: boolean;
  className?: string;
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

/**
 * The footer under a data table: rows per page, the range on screen ("41–60 of 948"), first, previous, next and
 * last, and a page box you can type into. Built for tables with hundreds of pages, where numbered buttons stop
 * helping. On a phone it keeps the range and the arrows and drops the rest.
 */
export function TableFooterPager({
  total,
  page,
  defaultPage = 1,
  pageSize,
  defaultPageSize = 20,
  pageSizes = [10, 20, 50, 100],
  onChange,
  itemLabel = "rows",
  disabled = false,
  className,
}: TableFooterPagerProps) {
  const id = useId();
  const [innerPage, setInnerPage] = useState(defaultPage);
  const [innerSize, setInnerSize] = useState(defaultPageSize);
  const [note, setNote] = useState("");
  const size = pageSize ?? innerSize;
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(pages, Math.max(1, page ?? innerPage));
  const from = total === 0 ? 0 : (current - 1) * size + 1;
  const to = Math.min(total, current * size);
  const fmt = (n: number) => n.toLocaleString("en-US");

  const commit = (p: number, s = size) => {
    const maxP = Math.max(1, Math.ceil(total / s));
    const next = Math.min(maxP, Math.max(1, p));
    if (page === undefined) setInnerPage(next);
    if (pageSize === undefined) setInnerSize(s);
    onChange?.(next, s);
    return next;
  };

  const typed = (el: HTMLInputElement) => {
    const raw = el.value;
    const n = Number(raw.trim());
    if (!raw.trim() || !Number.isFinite(n)) {
      setNote(`Type a page between 1 and ${pages}.`);
      return;
    }
    const went = commit(Math.round(n));
    el.value = String(went);
    setNote(went !== Math.round(n) ? `There are ${pages} pages, so you're on page ${went}.` : "");
  };

  const nav = (label: string, d: string, to: number, off: boolean, extra?: string): ReactNode => (
    <button
      type="button"
      aria-label={label}
      disabled={disabled || off}
      onClick={() => {
        commit(to);
        setNote("");
      }}
      className={cx(
        "grid h-8 w-8 place-items-center rounded-[7px] text-ink-2 outline-none transition-[background-color,color,box-shadow,transform] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] active:scale-[0.94] disabled:pointer-events-none disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-brand/50 max-sm:h-10 max-sm:w-10",
        extra,
      )}
    >
      <Icon d={d} />
    </button>
  );

  return (
    <nav aria-label={`${itemLabel} pages`} className={cx("flex w-full flex-col gap-2 text-[13px] text-ink-2", className)}>
      <div className="flex w-full flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <label htmlFor={`${id}-size`} className="flex items-center gap-2 max-sm:hidden">
          <span className="text-mute">Rows per page</span>
          <span className="relative">
            <select
              id={`${id}-size`}
              name="pageSize"
              value={size}
              disabled={disabled}
              onChange={(e) => {
                const s = Number(e.target.value);
                // Keep the first row that was on screen visible after the size changes.
                commit(Math.floor((from - 1) / s) + 1, s);
                setNote("");
              }}
              className="h-8 appearance-none rounded-[7px] bg-paper pl-2.5 pr-7 text-[13px] font-medium tabular-nums text-ink outline-none shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow] duration-150 hover:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-50"
            >
              {pageSizes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </label>

        <p className="tabular-nums text-mute" aria-live="polite">
          {total === 0 ? (
            `No ${itemLabel}`
          ) : (
            <>
              <span className="font-medium text-ink">
                {fmt(from)}–{fmt(to)}
              </span>{" "}
              of {fmt(total)} {itemLabel}
            </>
          )}
        </p>

        <div className="flex items-center gap-0.5 rounded-[10px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] max-sm:w-full max-sm:justify-between">
          {nav("First page", "M11.5 4 7.5 8l4 4M4.5 4v8", 1, current === 1, "max-sm:hidden")}
          {nav("Previous page", "M10 3.5 5.5 8l4.5 4.5", current - 1, current === 1)}
          <label htmlFor={`${id}-page`} className="mx-1 flex items-center gap-2">
            <span className="text-mute">Page</span>
            <input
              key={`${current}-${pages}`}
              id={`${id}-page`}
              name="page"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]*"
              defaultValue={current}
              disabled={disabled}
              aria-describedby={`${id}-note`}
              onFocus={(e) => e.currentTarget.select()}
              onBlur={(e) => {
                if (e.currentTarget.value !== String(current)) typed(e.currentTarget);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  typed(e.currentTarget);
                } else if (e.key === "Escape") {
                  e.currentTarget.value = String(current);
                  setNote("");
                } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  commit(current + (e.key === "ArrowUp" ? 1 : -1));
                }
              }}
              style={{ width: `${Math.max(2, String(pages).length) + 2.2}ch` }}
              className="h-8 rounded-[7px] bg-paper px-1 text-center text-[16px] font-medium tabular-nums text-ink outline-none shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] transition-[box-shadow] duration-150 focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] disabled:opacity-50 sm:text-[13px]"
            />
            <span className="whitespace-nowrap text-mute">of {fmt(pages)}</span>
          </label>
          {nav("Next page", "m6 3.5 4.5 4.5L6 12.5", current + 1, current === pages)}
          {nav("Last page", "M4.5 4l4 4-4 4M11.5 4v8", pages, current === pages, "max-sm:hidden")}
        </div>
      </div>
      <p id={`${id}-note`} role="status" className={cx("text-right text-[12px] text-ink", !note && "sr-only")}>
        {note}
      </p>
    </nav>
  );
}

export default TableFooterPager;
