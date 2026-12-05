"use client";

import { useState } from "react";
import { FilteredEmptyState, type ActiveFilter } from "@/components/kit/variants/empty-state-aui-166";

interface Invoice {
  no: string;
  client: string;
  status: "Paid" | "Overdue" | "Draft";
  days: number;
  amount: string;
}

const INVOICES: Invoice[] = [
  { no: "INV-1042", client: "Astabyte Studio", status: "Paid", days: 3, amount: "Rp 1.240.000" },
  { no: "INV-1041", client: "Rani Putri Design", status: "Overdue", days: 12, amount: "Rp 3.500.000" },
  { no: "INV-1039", client: "Astabyte Studio", status: "Overdue", days: 41, amount: "Rp 860.000" },
  { no: "INV-1037", client: "Dimas Arya & Co", status: "Draft", days: 5, amount: "Rp 2.150.000" },
  { no: "INV-1033", client: "Rani Putri Design", status: "Paid", days: 64, amount: "Rp 4.800.000" },
];

const START: ActiveFilter[] = [
  { id: "status", label: "Status", value: "Overdue" },
  { id: "client", label: "Client", value: "Astabyte Studio" },
  { id: "date", label: "Issued", value: "Last 7 days" },
];

const DAYS: Record<string, number> = { "Last 7 days": 7, "Last 30 days": 30, "Last 90 days": 90 };

export default function Demo() {
  const [filters, setFilters] = useState(START);
  const [query, setQuery] = useState("1039");

  const match = (list: ActiveFilter[], q: string) =>
    INVOICES.filter((r) =>
      list.every((f) => (f.id === "status" ? r.status === f.value : f.id === "client" ? r.client === f.value : f.id === "date" ? r.days <= (DAYS[f.value] ?? 999) : true)) && (!q || `${r.no} ${r.client}`.toLowerCase().includes(q.toLowerCase())),
    );
  const rows = match(filters, query);
  const date = filters.find((f) => f.id === "date");
  const widen = (value: string) => setFilters((l) => l.map((f) => (f.id === "date" ? { ...f, value } : f)));
  const suggestions = date
    ? ["Last 30 days", "Last 90 days"]
        .filter((v) => DAYS[v] > (DAYS[date.value] ?? 0))
        .map((v) => ({ label: v, count: match(filters.map((f) => (f.id === "date" ? { ...f, value: v } : f)), query).length, onClick: () => widen(v) }))
        .filter((s) => s.count > 0)
    : [];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[640px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h3 className="text-[14.5px] font-medium tracking-[-0.01em] text-ink">Invoices</h3>
          <button
            type="button"
            onClick={() => {
              setFilters(START);
              setQuery("1039");
            }}
            className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Reset filters
          </button>
        </div>
        {rows.length === 0 ? (
          <FilteredEmptyState
            noun="invoices"
            filters={filters}
            query={query || undefined}
            hiddenCount={INVOICES.length}
            onRemove={(id) => setFilters((l) => l.filter((f) => f.id !== id))}
            onClearQuery={() => setQuery("")}
            onClearAll={() => {
              setFilters([]);
              setQuery("");
            }}
            suggestions={suggestions}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <caption className="sr-only">Invoices</caption>
              <thead>
                <tr className="bg-paper-2 text-[12px] text-mute">
                  <th scope="col" className="px-4 py-2.5 font-medium">Invoice</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Client</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Status</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.no} className="border-t border-line">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-ink">{r.no}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink-2">{r.client}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink-2">{r.status}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-ink-2">{r.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-line px-4 py-2.5 text-[12.5px] tabular-nums text-mute">
              {rows.length} of {INVOICES.length} invoices
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
