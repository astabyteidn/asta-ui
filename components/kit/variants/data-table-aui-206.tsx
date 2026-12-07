"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui206-row { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui206 * { animation: none !important; transition: none !important } }`;

type Value = string | number;
export type GroupedRow = { id: string } & Record<string, Value>;

export interface GroupedColumn {
  key: string;
  header: string;
  align?: "left" | "right";
  /** Display text for a value. Also used for the totals. */
  format?: (v: number | string) => string;
  /** Sum this column per group and overall. */
  total?: "sum" | "avg" | "count";
  width?: string;
}

export interface GroupedDataTableProps {
  columns?: GroupedColumn[];
  rows?: GroupedRow[];
  /** Fields people can group by, as { key: label }. The first is the default. */
  groupOptions?: Record<string, string>;
  /** Controlled group field. */
  groupBy?: string;
  onGroupByChange?: (key: string) => void;
  /** Groups open on mount, for the first grouping. Default: all. */
  defaultOpen?: string[];
  label?: string;
  className?: string;
}

const money = (v: number | string) => `Rp ${Number(v).toLocaleString("id-ID")}`;

const SAMPLE_COLS: GroupedColumn[] = [
  { key: "invoice", header: "Invoice" },
  { key: "client", header: "Client" },
  { key: "status", header: "Status" },
  { key: "amount", header: "Amount", align: "right", format: money, total: "sum" },
];

const SAMPLE_ROWS: GroupedRow[] = [
  { id: "1", invoice: "INV-1042", client: "Astabyte Studio", status: "Paid", amount: 1240000 },
  { id: "2", invoice: "INV-1041", client: "Rani Putri Design", status: "Overdue", amount: 3500000 },
  { id: "3", invoice: "INV-1040", client: "Astabyte Studio", status: "Open", amount: 860000 },
];

/** Tracks whether a horizontal scroller has more content to the left or right, for the edge fades. */
function useEdgeFade<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const l = el.scrollLeft > 2;
      const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setEdge((p) => (p.l === l && p.r === r ? p : { l, r }));
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, []);
  return [ref, edge] as const;
}

const aggregate = (kind: GroupedColumn["total"], vals: number[]) =>
  kind === "count" ? vals.length : kind === "avg" ? (vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0) : vals.reduce((a, b) => a + b, 0);

/**
 * aui-206 · A table grouped by one field, with a subtotal under each group and a grand total at the foot.
 * Groups fold open and shut, people can regroup by another field, and the totals follow.
 */
export function GroupedDataTable({
  columns = SAMPLE_COLS,
  rows = SAMPLE_ROWS,
  groupOptions = { client: "Client", status: "Status" },
  groupBy,
  onGroupByChange,
  defaultOpen,
  label = "Invoices",
  className,
}: GroupedDataTableProps) {
  const keys = Object.keys(groupOptions);
  const [scroller, edge] = useEdgeFade<HTMLDivElement>();
  const STICK = cx("sticky left-0 z-[1]", edge.l && "shadow-[1px_0_0_var(--color-line),6px_0_12px_-8px_color-mix(in_srgb,var(--color-ink)_25%,transparent)]");
  const [innerBy, setInnerBy] = useState(keys[0]);
  const by = groupBy ?? innerBy;
  // Folded groups per grouping. `defaultOpen` only shapes the first grouping; others start open.
  const [closed, setClosed] = useState<Record<string, string[]>>(() => {
    if (!defaultOpen) return {};
    const all = [...new Set(rows.map((r) => String(r[by] ?? "None")))];
    return { [by]: all.filter((n) => !defaultOpen.includes(n)) };
  });

  const groups = new Map<string, GroupedRow[]>();
  for (const r of rows) {
    const g = String(r[by] ?? "None");
    groups.set(g, [...(groups.get(g) ?? []), r]);
  }
  const names = [...groups.keys()];
  const shut = closed[by] ?? [];
  const isOpen = (g: string) => !shut.includes(g);
  const toggle = (g: string) => setClosed((c) => ({ ...c, [by]: isOpen(g) ? [...shut, g] : shut.filter((x) => x !== g) }));
  const allOpen = shut.length === 0;

  const visible = columns.filter((c) => c.key !== by);
  const cell = (c: GroupedColumn, v: Value) => (c.format ? c.format(v) : String(v));
  const totals = (list: GroupedRow[]) => visible.map((c) => (c.total ? aggregate(c.total, list.map((r) => Number(r[c.key]) || 0)) : null));
  const firstTotal = visible.findIndex((c) => c.total);
  const span = firstTotal === -1 ? visible.length : firstTotal;

  const change = (k: string) => {
    if (groupBy === undefined) setInnerBy(k);
    onGroupByChange?.(k);
  };

  return (
    <div className={cx("aui206 flex w-full min-w-0 flex-col gap-3", className)}>
      <style href="asta-aui206" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {keys.length > 1 && (
          <div role="radiogroup" aria-label="Group by" className="inline-flex items-center gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <span className="px-2 text-[12px] text-mute" aria-hidden>
              Group by
            </span>
            {keys.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={by === k}
                onClick={() => change(k)}
                className="h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-checked:bg-paper aria-checked:text-ink aria-checked:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
              >
                {groupOptions[k]}
              </button>
            ))}
          </div>
        )}
        <Button variant="ghost" size="sm" onClick={() => setClosed((c) => ({ ...c, [by]: allOpen ? names : [] }))}>
          {allOpen ? "Collapse all" : "Expand all"}
        </Button>
      </div>

      <div className="relative overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <span aria-hidden className={cx("pointer-events-none absolute inset-y-0 right-0 z-[3] w-10 bg-gradient-to-l from-paper to-transparent transition-opacity duration-200", edge.r ? "opacity-100" : "opacity-0")} />
        <div ref={scroller} className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[440px] border-collapse text-[13.5px]">
            <caption className="sr-only">
              {label}, grouped by {groupOptions[by] ?? by}
            </caption>
            <thead>
              <tr>
                {visible.map((c, k) => (
                  <th key={c.key} scope="col" style={{ width: c.width }} className={cx("whitespace-nowrap bg-paper-2 px-4 py-2.5 text-[12px] font-normal text-mute", k === 0 && STICK, c.align === "right" ? "text-right" : "text-left")}>
                    {c.header}
                  </th>
                ))}
              </tr>
            </thead>
            {rows.length === 0 && (
              <tbody>
                <tr>
                  <td colSpan={visible.length} className="px-4 py-12 text-center text-[13px] text-mute">
                    No rows to group yet.
                  </td>
                </tr>
              </tbody>
            )}
            {names.map((g) => {
              const list = groups.get(g)!;
              const open = isOpen(g);
              const t = totals(list);
              return (
                <tbody key={`${by}:${g}`}>
                  <tr className="border-t border-line">
                    <th scope="rowgroup" colSpan={span} className="p-0 text-left font-normal">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => toggle(g)}
                        className="flex h-12 w-full items-center px-4 text-left outline-none transition-[background-color,box-shadow] duration-150 hover:bg-paper-2/70 focus-visible:bg-paper-2 focus-visible:shadow-[inset_2px_0_0_var(--color-brand)]"
                      >
                        <span className="sticky left-4 flex items-center gap-2.5">
                          <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-[6px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                            <svg viewBox="0 0 24 24" className={cx("h-3 w-3 text-ink-2 transition-transform duration-300 motion-reduce:transition-none", open && "rotate-90")} style={{ transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                              <path d="m9 6 6 6-6 6" />
                            </svg>
                          </span>
                          <span className="whitespace-nowrap font-medium tracking-[-0.01em] text-ink">{g}</span>
                          <span className="rounded-[6px] bg-paper-2 px-1.5 text-[11.5px] font-medium tabular-nums leading-5 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                            {list.length}
                            <span className="sr-only"> {list.length === 1 ? "row" : "rows"}</span>
                          </span>
                        </span>
                      </button>
                    </th>
                    {/* Folded groups keep their subtotal on the header row, so nothing is lost. */}
                    {visible.slice(span).map((c, i) => (
                      <td key={c.key} className={cx("whitespace-nowrap px-4 py-2.5 font-medium tabular-nums text-ink", c.align === "right" ? "text-right" : "text-left")}>
                        {!open && t[span + i] !== null ? (
                          <>
                            <span className="sr-only">Subtotal </span>
                            {cell(c, t[span + i]!)}
                          </>
                        ) : null}
                      </td>
                    ))}
                  </tr>
                  {open &&
                    list.map((r, i) => (
                      <tr key={r.id} className="group/row border-t border-line" style={{ animation: `aui206-row .35s ${EASE} ${Math.min(i, 8) * 25}ms both` }}>
                        {visible.map((c, k) => (
                          <td key={c.key} className={cx("h-11 whitespace-nowrap bg-paper pr-4 text-ink-2 transition-[background-color] duration-150 group-hover/row:bg-[color-mix(in_srgb,var(--color-paper-2)_60%,var(--color-paper))]", k === 0 ? cx("pl-[46px] font-mono text-[12.5px] text-ink", STICK) : "pl-4", c.align === "right" && "text-right tabular-nums text-ink")}>
                            {cell(c, r[c.key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  {open && firstTotal !== -1 && (
                    <tr className="border-t border-dashed border-line">
                      <td colSpan={span} className="h-10 whitespace-nowrap pl-[46px] pr-4 text-[12px] text-mute">
                        <span className="sticky left-[46px]">Subtotal · {g}</span>
                      </td>
                      {visible.slice(span).map((c, i) => (
                        <td key={c.key} className={cx("whitespace-nowrap px-4 py-2 text-[13px] font-medium tabular-nums text-ink", c.align === "right" ? "text-right" : "text-left")}>
                          {t[span + i] !== null ? cell(c, t[span + i]!) : ""}
                        </td>
                      ))}
                    </tr>
                  )}
                </tbody>
              );
            })}
            {firstTotal !== -1 && rows.length > 0 && (
              <tfoot>
                <tr className="border-t border-[color-mix(in_srgb,var(--color-ink)_12%,transparent)] bg-paper-2/70">
                  <th scope="row" colSpan={span} className="whitespace-nowrap px-4 py-3.5 text-left text-[13px] font-medium text-ink">
                    <span className="sticky left-4">
                      Total <span className="font-normal text-mute">· {rows.length} {rows.length === 1 ? "row" : "rows"} in {names.length} {names.length === 1 ? "group" : "groups"}</span>
                    </span>
                  </th>
                  {visible.slice(span).map((c, i) => {
                    const v = totals(rows)[span + i];
                    return (
                      <td key={c.key} className={cx("whitespace-nowrap px-4 py-3.5 text-[15px] font-medium tracking-[-0.02em] tabular-nums text-ink", c.align === "right" ? "text-right" : "text-left")}>
                        {v !== null ? cell(c, v) : ""}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

export default GroupedDataTable;
