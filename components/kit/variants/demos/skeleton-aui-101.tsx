"use client";

import { useEffect, useRef, useState } from "react";
import { TableSkeleton, type SkeletonColumn } from "@/components/kit/variants/skeleton-aui-101";

type Invoice = { id: string; customer: string; email: string; status: "Paid" | "Due" | "Overdue"; amount: number };

const INVOICES: Invoice[] = [
  { id: "INV-1042", customer: "Rani Putri", email: "rani@kopikita.id", status: "Paid", amount: 1240000 },
  { id: "INV-1041", customer: "Dimas Arya", email: "dimas@lautbiru.co", status: "Due", amount: 860000 },
  { id: "INV-1040", customer: "Nadia Halim", email: "nadia@studiorupa.id", status: "Paid", amount: 2150000 },
  { id: "INV-1039", customer: "Bayu Pratama", email: "bayu@tokobatik.id", status: "Overdue", amount: 475000 },
  { id: "INV-1038", customer: "Sekar Ayu", email: "sekar@rumahteh.id", status: "Paid", amount: 990000 },
];

const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const MARK = { Paid: "✓", Due: "○", Overdue: "!" } as const;

const COLUMNS: SkeletonColumn<Invoice>[] = [
  {
    key: "customer",
    header: "Customer",
    width: "42%",
    skeleton: "person",
    cell: (r) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2">
          {r.customer.split(" ").map((w) => w[0]).join("")}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium">{r.customer}</span>
          <span className="block truncate text-[12px] text-mute">{r.email}</span>
        </span>
      </span>
    ),
  },
  { key: "id", header: "Invoice", width: "20%", hideOnMobile: true, cell: (r) => <span className="text-ink-2">{r.id}</span> },
  {
    key: "status",
    header: "Status",
    width: "18%",
    skeleton: "pill",
    cell: (r) => (
      <span className={`inline-flex h-6 items-center gap-1 rounded-[6px] px-2 text-[12px] font-medium ${r.status === "Paid" ? "bg-paper-2 text-ink-2" : r.status === "Overdue" ? "bg-ink text-paper" : "text-ink shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
        <span aria-hidden>{MARK[r.status]}</span>
        {r.status}
      </span>
    ),
  },
  { key: "amount", header: "Amount", width: "20%", align: "right", skeleton: "number", cell: (r) => rupiah(r.amount) },
];

const VIEWS = ["Loaded", "Error", "Empty"] as const;

export default function Demo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Loaded");
  const [loading, setLoading] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = (v: (typeof VIEWS)[number]) => {
    setView(v);
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLoading(false), 1800);
  };
  useEffect(() => {
    timer.current = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div className="flex w-full max-w-[640px] flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-mute">Loads for under two seconds, then shows the result.</p>
        <div role="group" aria-label="Reload with" className="flex gap-1 rounded-[9px] bg-paper-2 p-1">
          {VIEWS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={!loading && view === v}
              onClick={() => load(v)}
              className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink"
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <TableSkeleton
        className="max-w-[640px]"
        label="Recent invoices"
        columns={COLUMNS}
        rows={view === "Empty" ? [] : INVOICES}
        rowKey={(r) => r.id}
        loading={loading}
        error={view === "Error" ? "Invoices didn't load. Check your connection and load them again." : null}
        onRetry={() => load("Loaded")}
        empty="No invoices this month. New ones show up here when you send them."
      />
    </div>
  );
}
