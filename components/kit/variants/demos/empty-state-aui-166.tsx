"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="w-full max-w-[640px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Invoices</h3>
            <p className="mt-0.5 text-[13px] text-mute">Astabyte · December</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setFilters(START);
              setQuery("1039");
            }}
          >
            Reset filters
          </Button>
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
                <tr className="text-[12px] text-mute">
                  <th scope="col" className="px-5 py-2.5 font-normal">Invoice</th>
                  <th scope="col" className="px-4 py-2.5 font-normal">Client</th>
                  <th scope="col" className="px-4 py-2.5 font-normal">Status</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-normal">Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.no} className="h-12 border-t border-line transition-[background-color] duration-150 hover:bg-paper-2/70">
                    <td className="whitespace-nowrap px-5 font-mono text-[12.5px] text-ink">{r.no}</td>
                    <td className="whitespace-nowrap px-4 text-ink-2">{r.client}</td>
                    <td className="whitespace-nowrap px-4">
                      <span className={`inline-flex rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium ${r.status === "Paid" ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"}`}>{r.status}</span>
                    </td>
                    <td className="whitespace-nowrap px-5 text-right tabular-nums text-ink">{r.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-line px-5 py-3 text-[12.5px] tabular-nums text-mute">
              {rows.length} of {INVOICES.length} invoices
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
