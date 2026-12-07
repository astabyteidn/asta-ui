"use client";

import { useState } from "react";
import { ViewOptionsMenu, type ViewState } from "@/components/kit/variants/dropdown-menu-aui-141";

type Row = { name: string; owner: string; status: string; due: string; amount: number; created: number; updated: number };

const ROWS: Row[] = [
  { name: "Kopi Kita renewal", owner: "Rani Putri", status: "Sent", due: "12 Dec", amount: 1240000, created: 3, updated: 5 },
  { name: "Laut Biru setup fee", owner: "Dimas Arya", status: "Draft", due: "18 Dec", amount: 860000, created: 5, updated: 4 },
  { name: "Studio Rupa retainer", owner: "Nadia Halim", status: "Paid", due: "2 Dec", amount: 2150000, created: 1, updated: 2 },
  { name: "Toko Batik add-on", owner: "Bayu Pratama", status: "Overdue", due: "28 Nov", amount: 475000, created: 2, updated: 1 },
  { name: "Rumah Teh annual", owner: "Sekar Ayu", status: "Sent", due: "20 Dec", amount: 3900000, created: 4, updated: 3 },
];

const COLS = [
  { value: "name", label: "Name", locked: true },
  { value: "owner", label: "Owner" },
  { value: "status", label: "Status" },
  { value: "due", label: "Due date" },
  { value: "amount", label: "Amount" },
];
const START: ViewState = { sort: "updated", dir: "desc", columns: ["name", "owner", "status", "amount"] };
const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function Demo() {
  const [view, setView] = useState(START);

  const key = view.sort as "updated" | "created" | "name" | "amount";
  const rows = [...ROWS].sort((a, b) => {
    const d = key === "name" ? a.name.localeCompare(b.name) : a[key] - b[key];
    return view.dir === "asc" ? d : -d;
  });
  const shown = COLS.filter((c) => view.columns.includes(c.value));
  const cell = (r: Row, c: string) => (c === "amount" ? rp(r.amount) : c === "due" ? r.due : c === "status" ? r.status : c === "owner" ? r.owner : r.name);

  const total = ROWS.reduce((n, r) => n + r.amount, 0);
  const paid = ROWS.filter((r) => r.status === "Paid").reduce((n, r) => n + r.amount, 0);

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 pt-8 sm:p-8">
      <div className="w-full max-w-[660px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-start justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
          <div className="min-w-0">
            <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Invoices</h3>
            <p className="mt-0.5 text-[13px] text-mute">December · {ROWS.length} open</p>
          </div>
          <ViewOptionsMenu columns={COLS} value={view} onChange={setView} resetTo={START} />
        </div>
        <div className="mx-5 mb-4 grid grid-cols-2 gap-2 sm:mx-6">
          {[
            ["Outstanding", total - paid],
            ["Collected", paid],
          ].map(([l, n]) => (
            <div key={l} className="rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <p className="text-[12px] text-mute">{l}</p>
              <p className="mt-1 whitespace-nowrap text-[18px] font-medium tracking-[-0.025em] tabular-nums text-ink">
                <span className="mr-1 text-[0.7em] text-mute">Rp</span>
                {(n as number).toLocaleString("id-ID")}
              </p>
            </div>
          ))}
        </div>
        <div className="overflow-x-auto border-t border-line">
          <table className="w-full min-w-[440px] text-[13px]">
            <thead>
              <tr className="text-left text-[12px] text-mute">
                {shown.map((c) => (
                  <th key={c.value} scope="col" className={`h-10 whitespace-nowrap px-3 font-medium first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6 ${c.value === "amount" ? "text-right" : ""}`}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-t border-line transition-[background-color] duration-150 hover:bg-paper-2/70">
                  {shown.map((c) => (
                    <td key={c.value} className={`h-12 whitespace-nowrap px-3 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6 ${c.value === "name" ? "font-medium tracking-[-0.005em] text-ink" : "text-ink-2"} ${c.value === "amount" ? "text-right tabular-nums" : ""} ${c.value === "due" ? "tabular-nums" : ""}`}>
                      {c.value === "status" ? <Status s={r.status} /> : c.value === "owner" ? <Owner n={r.owner} /> : cell(r, c.value)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Owner({ n }: { n: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden className="grid h-6 w-6 place-items-center rounded-full bg-paper-2 text-[10.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
        {n.split(" ").map((w) => w[0]).join("")}
      </span>
      {n}
    </span>
  );
}

function Status({ s }: { s: string }) {
  const brand = s === "Paid";
  const strong = s === "Overdue";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium ${brand ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : strong ? "bg-ink text-paper" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${brand ? "bg-brand" : strong ? "bg-paper" : "bg-mute"}`} />
      {s}
    </span>
  );
}
