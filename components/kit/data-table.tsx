"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";
import { Input } from "@/components/kit/input";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-table-row { from { opacity: 0; transform: translateY(6px) } }`;
const EASE = "cubic-bezier(.16,1,.3,1)";
const SPRING = "ease-[linear(0,.009,.035_2.1%,.141_4.4%,.723_12.9%,.938,1.077_20.4%,1.121_22.5%,1.149_25.5%,1.163,1.154_34.6%,1.017_52.2%,.993_62.5%,.998_85%,1)]";

export interface DataTableColumn<T> {
  /** A field of the row, or any id when you render the cell yourself. */
  key: string;
  header: ReactNode;
  /** Custom cell. Defaults to the field's value as text. */
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  /** What to sort by when the field isn't a plain string or number. */
  sortValue?: (row: T) => string | number;
  align?: "left" | "center" | "right";
  /** CSS width, e.g. "120px" or "30%". */
  width?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  /** A stable id per row (used for selection). */
  getRowId: (row: T) => string;
  /** Show checkboxes and a select-all. */
  selectable?: boolean;
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Show a search box. Matches any column's text, or your own `filter`. */
  searchable?: boolean;
  searchPlaceholder?: string;
  filter?: (row: T, query: string) => boolean;
  /** Rows per page. 0 shows everything. */
  pageSize?: number;
  /** Right side of the toolbar, or of the selection bar once rows are selected. Gets the selected rows. */
  actions?: (selected: T[]) => ReactNode;
  /** Shown when there is no data at all. */
  empty?: ReactNode;
  /** Scroll height of the body. The header sticks while you scroll. */
  maxHeight?: number | string;
  /** Accessible name for the table. */
  label?: string;
  className?: string;
}

type Sort = { key: string; dir: "asc" | "desc" } | null;

const field = (row: unknown, key: string) => (row as Record<string, unknown>)[key];

function Check({ state, onToggle, label }: { state: boolean | "mixed"; onToggle: () => void; label: string }) {
  const on = state === true;
  const mixed = state === "mixed";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state}
      aria-label={label}
      onClick={onToggle}
      className={cx(
        "relative grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[6px] outline-none before:absolute before:-inset-3 transition-[background-color,box-shadow,scale] duration-200 active:scale-90",
        "focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
        on || mixed
          ? "bg-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]"
          : "bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)] hover:shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_40%,transparent)]",
      )}
    >
      <svg viewBox="0 0 24 24" className="col-start-1 row-start-1 h-3 w-3 text-on-brand" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path
          d="m5 12.5 4.5 4.5L19 7.5"
          pathLength={1}
          strokeDasharray="1"
          className="transition-[stroke-dashoffset] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
          style={{ strokeDashoffset: on ? 0 : 1, transitionDuration: on ? "380ms" : "120ms" }}
        />
      </svg>
      <span aria-hidden className={cx("col-start-1 row-start-1 h-[2.2px] w-2 rounded-full bg-on-brand transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]", mixed ? "scale-x-100" : "scale-x-0")} />
    </button>
  );
}

/** The sticky header cells. Solid, so rows scroll under them. */
const HEAD = "sticky top-0 z-10 bg-[color-mix(in_srgb,var(--color-paper-2)_70%,var(--color-paper))] shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]";

const ALIGN = { left: "text-left justify-start", center: "text-center justify-center", right: "text-right justify-end" } as const;

const Chevron = ({ dir }: { dir: "left" | "right" }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={dir === "left" ? "M14.5 6l-6 6 6 6" : "M9.5 6l6 6-6 6"} />
  </svg>
);

/**
 * A data table: click a header to sort (ascending, descending, off), search across columns, select rows
 * with a select-all that covers the current page, and page through. Rows glide to their new places when you
 * sort, a bar rises with your `actions` when you select, the header sticks while the body scrolls, and an
 * empty search says so.
 */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  selectable,
  selected,
  defaultSelected = [],
  onSelectedChange,
  searchable,
  searchPlaceholder = "Search…",
  filter,
  pageSize = 8,
  actions,
  empty,
  maxHeight,
  label,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(null);
  const [page, setPage] = useState(0);
  const [inner, setInner] = useState<string[]>(defaultSelected);
  // Only ids still in `data` count. Stale ones drop out on the next change.
  const present = new Set(data.map(getRowId));
  const picked = new Set((selected ?? inner).filter((id) => present.has(id)));

  const setPicked = (next: Set<string>) => {
    const ids = [...next];
    if (selected === undefined) setInner(ids);
    onSelectedChange?.(ids);
  };

  const q = query.trim().toLowerCase();
  const rows = q
    ? data.filter((r) => (filter ? filter(r, q) : columns.some((c) => String(field(r, c.key) ?? "").toLowerCase().includes(q))))
    : data;

  const sortCol = sort && columns.find((c) => c.key === sort.key);
  const sorted = sortCol
    ? [...rows].sort((a, b) => {
        const va = sortCol.sortValue ? sortCol.sortValue(a) : (field(a, sortCol.key) as string | number);
        const vb = sortCol.sortValue ? sortCol.sortValue(b) : (field(b, sortCol.key) as string | number);
        const d = typeof va === "number" && typeof vb === "number" ? va - vb : String(va ?? "").localeCompare(String(vb ?? ""), undefined, { numeric: true });
        return sort!.dir === "asc" ? d : -d;
      })
    : rows;

  const size = pageSize > 0 ? pageSize : Math.max(1, sorted.length);
  const pages = Math.max(1, Math.ceil(sorted.length / size));
  const pg = Math.min(page, pages - 1);
  const view = sorted.slice(pg * size, pg * size + size);

  const pageIds = view.map(getRowId);
  const onPage = pageIds.filter((id) => picked.has(id)).length;
  const allState: boolean | "mixed" = onPage === 0 ? false : onPage === pageIds.length ? true : "mixed";

  const toggleAll = () => {
    const next = new Set(picked);
    if (allState === true) pageIds.forEach((id) => next.delete(id));
    else pageIds.forEach((id) => next.add(id));
    setPicked(next);
  };
  const toggle = (id: string) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
  };

  // Sorting: remember where each row is, then let it glide from there to its new place.
  const trs = useRef(new Map<string, HTMLTableRowElement>());
  const flip = useRef<Map<string, number> | null>(null);
  useLayoutEffect(() => {
    const from = flip.current;
    flip.current = null;
    if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    trs.current.forEach((el, id) => {
      const d = (from.get(id) ?? el.offsetTop) - el.offsetTop;
      if (d) el.animate([{ transform: `translateY(${d}px)` }, { transform: "none" }], { duration: 480, easing: EASE });
    });
  }, [sort]);

  // A fade at the edge says there is more to scroll to.
  const scroller = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ x: false, y: false });
  const measure = () => {
    const el = scroller.current;
    const table = el?.firstElementChild as HTMLElement | null | undefined;
    if (!el || !table) return;
    // The table's own size, not scrollHeight: rows that are still sliding in would add to that.
    const x = table.offsetWidth - el.clientWidth - el.scrollLeft > 4;
    const y = table.offsetHeight - el.clientHeight - el.scrollTop > 4;
    setMore((m) => (m.x === x && m.y === y ? m : { x, y }));
  };
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);

  const cycle = (key: string) => {
    flip.current = new Map([...trs.current].map(([id, el]) => [id, el.offsetTop]));
    setSort((s) => (!s || s.key !== key ? { key, dir: "asc" } : s.dir === "asc" ? { key, dir: "desc" } : null));
    setPage(0);
  };

  const selectedRows = data.filter((r) => picked.has(getRowId(r)));
  // Changing this remounts the body so the rows animate in again.
  const pass = `${pg}:${q}`;
  const selecting = !!selectable && picked.size > 0;
  const cols = columns.length + (selectable ? 1 : 0);

  return (
    <div className={cx("flex w-full flex-col gap-3", className)}>
      <style href="asta-data-table" precedence="asta">{KEYFRAMES}</style>

      {(searchable || actions) && (
        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <Input
              size="sm"
              type="search"
              name="q"
              autoComplete="off"
              clearable
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder.replace(/…$/, "")}
              className="min-w-[160px] flex-1 !text-[16px] sm:max-w-[280px] sm:!text-[13.5px]"
              iconLeft={
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <circle cx="10.75" cy="10.75" r="6.75" />
                  <path d="m15.75 15.75 4.75 4.75" />
                </svg>
              }
            />
          )}
          {actions && <div className="ml-auto flex min-h-9 items-center gap-2">{!selecting && actions(selectedRows)}</div>}
        </div>
      )}

      <div className="relative overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <div className="relative">
        <div ref={scroller} onScroll={measure} className="overflow-auto" style={{ maxHeight }}>
          <table aria-label={label} className="w-full border-separate border-spacing-0 text-[13.5px]">
            <thead>
              <tr>
                {selectable && (
                  <th scope="col" className={cx(HEAD, "w-11 py-2.5 pl-4 pr-1")}>
                    <Check state={allState} onToggle={toggleAll} label={allState === true ? "Deselect all rows on this page" : "Select all rows on this page"} />
                  </th>
                )}
                {columns.map((c) => {
                  const active = sort?.key === c.key;
                  const align = ALIGN[c.align ?? "left"];
                  return (
                    <th
                      key={c.key}
                      scope="col"
                      aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : c.sortable ? "none" : undefined}
                      style={{ width: c.width }}
                      className={cx(HEAD, "whitespace-nowrap px-4 py-2.5 text-[12.5px] font-medium text-mute", align)}
                    >
                      {c.sortable ? (
                        <button
                          type="button"
                          onClick={() => cycle(c.key)}
                          className={cx(
                            "group/sort -mx-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 outline-none transition-colors duration-150 hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50",
                            active && "text-ink",
                            c.align === "right" && "flex-row-reverse",
                          )}
                        >
                          {c.header}
                          <svg
                            viewBox="0 0 24 24"
                            className={cx(
                              "h-3.5 w-3.5 transition-[rotate,scale,opacity] duration-600 motion-reduce:transition-none",
                              SPRING,
                              active ? "text-brand opacity-100" : "scale-75 opacity-35 group-hover/sort:opacity-70 group-focus-visible/sort:opacity-70",
                              active && sort!.dir === "desc" && "rotate-180",
                            )}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.25"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden
                          >
                            <path d="M12 20V4" />
                            <path d="m6 10 6-6 6 6" />
                          </svg>
                        </button>
                      ) : (
                        c.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody key={pass}>
              {view.length === 0 ? (
                <tr>
                  <td colSpan={cols} className="px-4 py-14 text-center">
                    {q ? (
                      <div className="mx-auto flex max-w-[260px] flex-col items-center gap-1.5">
                        <span className="grid h-10 w-10 place-items-center rounded-[10px] bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-brand">
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <circle cx="10.75" cy="10.75" r="6.75" />
                            <path d="m15.75 15.75 4.75 4.75" />
                            <path d="M8 10.75h5.5" />
                          </svg>
                        </span>
                        <p className="mt-1.5 text-[14px] font-medium text-ink">No matches</p>
                        <p className="text-[13px] text-mute">Nothing matches “{query.trim()}”.</p>
                        <Button size="sm" variant="outline" className="mt-2" onClick={() => setQuery("")}>
                          Clear search
                        </Button>
                      </div>
                    ) : (
                      (empty ?? <p className="text-[13.5px] text-mute">No rows yet.</p>)
                    )}
                  </td>
                </tr>
              ) : (
                view.map((row, i) => {
                  const id = getRowId(row);
                  const on = picked.has(id);
                  return (
                    <tr
                      key={id}
                      ref={(el) => {
                        if (el) trs.current.set(id, el);
                        else trs.current.delete(id);
                      }}
                      className={cx("group/row transition-colors duration-150 motion-reduce:!animate-none [&>td]:border-ink/6 [&:not(:last-child)>td]:border-b", on ? "bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)]" : "hover:bg-ink/4")}
                      style={{ animation: `asta-table-row .42s ${EASE} ${Math.min(i, 12) * 28}ms both` }}
                    >
                      {selectable && (
                        <td className="py-3 pl-4 pr-1 align-middle">
                          <Check state={on} onToggle={() => toggle(id)} label={`Select row ${pg * size + i + 1}`} />
                        </td>
                      )}
                      {columns.map((c) => (
                        <td key={c.key} className={cx("whitespace-nowrap px-4 py-3 align-middle text-ink-2", ALIGN[c.align ?? "left"], c.align === "right" && "tabular-nums")}>
                          {c.cell ? c.cell(row) : String(field(row, c.key) ?? "")}
                        </td>
                      ))}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <span aria-hidden className={cx("pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 bg-gradient-to-t from-paper to-transparent transition-opacity duration-200", !more.y && "opacity-0")} />
        <span aria-hidden className={cx("pointer-events-none absolute inset-y-0 right-0 z-20 w-10 bg-gradient-to-l from-paper to-transparent transition-opacity duration-200", !more.x && "opacity-0")} />
        </div>

        <div className="flex min-h-12 items-center justify-between gap-3 border-t border-ink/8 py-1.5 pl-4 pr-2 text-[12.5px] text-mute" inert={selecting}>
          <p className="tabular-nums" aria-live="polite">
            {sorted.length > 0 ? (
              <>
                {pg * size + 1} to {Math.min(sorted.length, pg * size + size)} of {sorted.length}
              </>
            ) : (
              "0 rows"
            )}
          </p>
          {pages > 1 && (
            <nav aria-label="Pagination" className="flex items-center gap-1">
              <Button size="sm" variant="ghost" iconOnly aria-label="Previous page" disabled={pg === 0} onClick={() => setPage(pg - 1)}>
                <Chevron dir="left" />
              </Button>
              <span className="min-w-[78px] text-center tabular-nums">
                Page <span className="font-medium text-ink">{pg + 1}</span> of {pages}
              </span>
              <Button size="sm" variant="ghost" iconOnly aria-label="Next page" disabled={pg >= pages - 1} onClick={() => setPage(pg + 1)}>
                <Chevron dir="right" />
              </Button>
            </nav>
          )}
        </div>

        {/* Rises over the footer while rows are selected. */}
        {selectable && (
          <div
            inert={!selecting}
            className={cx(
              "absolute inset-x-0 bottom-0 z-30 flex min-h-12 items-center gap-2 border-t border-[color-mix(in_srgb,var(--color-brand)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-brand)_10%,var(--color-paper))] py-1.5 pl-4 pr-2 text-[13px] text-ink transition-transform ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none",
              selecting ? "translate-y-0 duration-350" : "translate-y-[calc(100%+1px)] duration-200",
            )}
          >
            <p className="mr-auto flex items-center whitespace-nowrap tabular-nums" aria-live="polite">
              <span className="mr-1 font-medium">{picked.size}</span> selected
              <Button size="xs" variant="ghost" className="ml-1" onClick={() => setPicked(new Set())}>
                Clear
              </Button>
            </p>
            {selecting && actions && <div className="flex min-w-0 items-center gap-2">{actions(selectedRows)}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

export default DataTable;
