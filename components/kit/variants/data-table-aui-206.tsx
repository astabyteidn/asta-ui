"use client";

import { useState } from "react";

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
          <div role="radiogroup" aria-label="Group by" className="inline-flex items-center gap-1 rounded-[9px] bg-paper-2 p-0.5">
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
                className="h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-checked:bg-paper aria-checked:text-ink aria-checked:shadow-[0_1px_2px_rgb(0_0_0/0.08),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
              >
                {groupOptions[k]}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => setClosed((c) => ({ ...c, [by]: allOpen ? names : [] }))}
          className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <div className="overflow-hidden rounded-[12px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[440px] border-collapse text-[13.5px]">
            <caption className="sr-only">
              {label}, grouped by {groupOptions[by] ?? by}
            </caption>
            <thead>
              <tr>
                {visible.map((c) => (
                  <th key={c.key} scope="col" style={{ width: c.width }} className={cx("whitespace-nowrap bg-paper-2 px-4 py-2.5 text-[12px] font-medium text-mute", c.align === "right" ? "text-right" : "text-left")}>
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
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-left outline-none transition-colors hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--color-ink)_4%,transparent)] focus-visible:shadow-[inset_2px_0_0_var(--color-brand)]"
                      >
                        <svg viewBox="0 0 16 16" className={cx("h-3.5 w-3.5 shrink-0 text-mute transition-transform duration-300", open && "rotate-90")} style={{ transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="m6 4 4 4-4 4" />
                        </svg>
                        <span className="font-medium text-ink">{g}</span>
                        <span className="rounded-[5px] bg-paper-2 px-1.5 text-[11.5px] font-medium tabular-nums leading-5 text-ink-2">
                          {list.length}
                          <span className="sr-only"> {list.length === 1 ? "row" : "rows"}</span>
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
                      <tr key={r.id} className="border-t border-line transition-colors hover:bg-[color-mix(in_srgb,var(--color-ink)_2.5%,transparent)]" style={{ animation: `aui206-row .35s ${EASE} ${Math.min(i, 8) * 25}ms both` }}>
                        {visible.map((c, k) => (
                          <td key={c.key} className={cx("whitespace-nowrap py-2.5 pr-4 text-ink-2", k === 0 ? "pl-[42px]" : "pl-4", c.align === "right" && "text-right tabular-nums")}>
                            {cell(c, r[c.key])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  {open && firstTotal !== -1 && (
                    <tr className="border-t border-dashed border-line">
                      <td colSpan={span} className="py-2 pl-[42px] pr-4 text-[12.5px] text-mute">
                        Subtotal · {g}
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
                <tr className="border-t-2 border-[color-mix(in_srgb,var(--color-ink)_14%,transparent)] bg-paper-2">
                  <th scope="row" colSpan={span} className="px-4 py-3 text-left text-[13px] font-medium text-ink">
                    Total · {rows.length} {rows.length === 1 ? "row" : "rows"} in {names.length} {names.length === 1 ? "group" : "groups"}
                  </th>
                  {visible.slice(span).map((c, i) => {
                    const v = totals(rows)[span + i];
                    return (
                      <td key={c.key} className={cx("whitespace-nowrap px-4 py-3 text-[14px] font-medium tabular-nums text-ink", c.align === "right" ? "text-right" : "text-left")}>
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
