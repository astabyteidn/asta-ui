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

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 pt-8 sm:p-8">
      <div className="w-full max-w-[640px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div>
            <h3 className="text-[14px] font-medium text-ink">Invoices</h3>
            <p className="text-[12px] text-mute">December · 5 open</p>
          </div>
          <ViewOptionsMenu columns={COLS} value={view} onChange={setView} resetTo={START} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-[12px] text-mute">
                {shown.map((c) => (
                  <th key={c.value} scope="col" className={`h-9 px-4 font-medium first:pl-5 last:pr-5 ${c.value === "amount" ? "text-right" : ""}`}>
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.name} className="border-b border-line last:border-0">
                  {shown.map((c) => (
                    <td key={c.value} className={`h-11 px-4 first:pl-5 last:pr-5 ${c.value === "name" ? "font-medium text-ink" : "text-ink-2"} ${c.value === "amount" ? "text-right tabular-nums" : ""}`}>
                      {cell(r, c.value)}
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
