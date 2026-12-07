"use client";

import { useEffect, useRef, useState } from "react";
import { TableSkeleton, type SkeletonColumn } from "@/components/kit/variants/skeleton-aui-101";

type Status = "Paid" | "Due" | "Overdue";
type Invoice = { id: string; customer: string; email: string; status: Status; amount: number };

const INVOICES: Invoice[] = [
  { id: "INV-1042", customer: "Rani Putri", email: "rani@kopikita.id", status: "Paid", amount: 1240000 },
  { id: "INV-1041", customer: "Dimas Arya", email: "dimas@lautbiru.co", status: "Due", amount: 860000 },
  { id: "INV-1040", customer: "Nadia Halim", email: "nadia@studiorupa.id", status: "Paid", amount: 2150000 },
  { id: "INV-1039", customer: "Bayu Pratama", email: "bayu@tokobatik.id", status: "Overdue", amount: 475000 },
  { id: "INV-1038", customer: "Sekar Ayu", email: "sekar@rumahteh.id", status: "Paid", amount: 990000 },
];

const PILL: Record<Status, string> = {
  Paid: "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand",
  Due: "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
  Overdue: "bg-ink text-paper",
};

function StatusPill({ s, small }: { s: Status; small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-[6px] font-medium ${small ? "h-5 px-1.5 text-[11px]" : "h-[22px] px-1.5 text-[11.5px]"} ${PILL[s]}`}>
      <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {s === "Paid" ? <path d="m3 6.3 2 2 4-4.6" /> : s === "Due" ? <><circle cx="6" cy="6" r="4" /><path d="M6 4v2.2l1.3.8" /></> : <path d="M6 3v3.5M6 8.6v.1" />}
      </svg>
      {s}
    </span>
  );
}

const COLUMNS: SkeletonColumn<Invoice>[] = [
  {
    key: "customer",
    header: "Customer",
    skeleton: "person",
    cell: (r) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {r.customer.split(" ").map((w) => w[0]).join("")}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium tracking-[-0.01em]">{r.customer}</span>
          <span className="block truncate text-[12px] text-mute">{r.email}</span>
        </span>
      </span>
    ),
  },
  { key: "id", header: "Invoice", width: 104, hideOnMobile: true, cell: (r) => <span className="font-mono text-[12.5px] text-ink-2">{r.id}</span> },
  { key: "status", header: "Status", width: 112, skeleton: "pill", hideOnMobile: true, cell: (r) => <StatusPill s={r.status} /> },
  {
    key: "amount",
    header: "Amount",
    width: 128,
    align: "right",
    skeleton: "number",
    cell: (r) => (
      <span className="flex flex-col items-end gap-1">
        <span className="font-medium tracking-[-0.01em]">
          <span className="mr-1 text-[11.5px] font-normal text-mute">Rp</span>
          {r.amount.toLocaleString("id-ID")}
        </span>
        {/* The status column hides on phones, so the pill moves under the amount. */}
        <span className="sm:hidden">
          <StatusPill s={r.status} small />
        </span>
      </span>
    ),
  },
];

const VIEWS = ["Loaded", "Error", "Empty"] as const;
const SEG =
  "h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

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
      <div className="flex w-full max-w-[640px] flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Recent invoices</p>
          <p className="mt-0.5 text-[13px] text-mute">December · Astabyte Studio</p>
        </div>
        <div role="group" aria-label="Reload with" className="flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {VIEWS.map((v) => (
            <button key={v} type="button" aria-pressed={!loading && view === v} onClick={() => load(v)} className={SEG}>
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
