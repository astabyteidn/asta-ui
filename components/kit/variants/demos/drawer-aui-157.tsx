"use client";

import { useState } from "react";
import { InspectorPanel } from "@/components/kit/variants/drawer-aui-157";

const ORDERS = [
  { id: "ORD-2041", who: "Rani Putri", city: "Bandung", total: 1_240_000, status: "Paid", items: ["Growth plan · 1 year", "Extra seats × 4"], at: "Today, 09:12" },
  { id: "ORD-2040", who: "Dimas Arya", city: "Surabaya", total: 468_000, status: "Refunded", items: ["Starter plan · 3 months"], at: "Today, 08:40" },
  { id: "ORD-2039", who: "Nadia Rahma", city: "Jakarta", total: 3_120_000, status: "Paid", items: ["Scale plan · 1 year", "Priority support"], at: "Yesterday, 17:05" },
  { id: "ORD-2038", who: "Bayu Saputra", city: "Yogyakarta", total: 156_000, status: "Pending", items: ["Extra seat × 1"], at: "Yesterday, 11:30" },
  { id: "ORD-2037", who: "Sari Wulandari", city: "Medan", total: 936_000, status: "Paid", items: ["Growth plan · 3 months"], at: "2 Dec, 14:22" },
];

const idr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const o = ORDERS[i];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="relative h-[400px] w-full max-w-[720px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <p className="text-[14.5px] font-medium tracking-[-0.01em] text-ink">Orders</p>
          <span className="text-[12px] text-mute">{ORDERS.length} this week</span>
        </div>
        <ul>
          {ORDERS.map((r, j) => (
            <li key={r.id}>
              <button
                type="button"
                aria-current={open && j === i ? "true" : undefined}
                onClick={() => {
                  setI(j);
                  setOpen(true);
                }}
                className="flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left outline-none transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,transparent)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 aria-[current]:bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)]"
              >
                <span className="w-[76px] shrink-0 font-mono text-[12px] text-mute">{r.id}</span>
                <span className="min-w-0 flex-1 truncate text-[13.5px] text-ink">{r.who}</span>
                <span className="hidden w-16 shrink-0 text-[12.5px] text-mute sm:block">{r.status}</span>
                <span className="shrink-0 text-right text-[13px] tabular-nums text-ink-2">{idr(r.total)}</span>
              </button>
            </li>
          ))}
        </ul>
        <InspectorPanel
          open={open}
          onOpenChange={setOpen}
          itemKey={o.id}
          title={o.who}
          subtitle={
            <>
              <span className="font-mono">{o.id}</span> · {o.at}
            </>
          }
          position={`${i + 1} of ${ORDERS.length}`}
          onPrev={i > 0 ? () => setI(i - 1) : undefined}
          onNext={i < ORDERS.length - 1 ? () => setI(i + 1) : undefined}
          footer={
            <>
              <button type="button" className="h-9 flex-1 rounded-[8px] px-3 text-[13px] font-medium text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
                Email receipt
              </button>
              <button type="button" disabled={o.status !== "Paid"} className="h-9 flex-1 rounded-[8px] bg-ink px-3 text-[13px] font-medium text-paper outline-none disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper">
                Refund order
              </button>
            </>
          }
        >
          <dl className="divide-y divide-line text-[13px]">
            {[
              ["Status", o.status],
              ["City", o.city],
              ["Total", idr(o.total)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5">
                <dt className="text-mute">{k}</dt>
                <dd className="text-right tabular-nums text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[12px] font-medium text-mute">Items</p>
          <ul className="mt-1.5 space-y-1.5">
            {o.items.map((it) => (
              <li key={it} className="rounded-[8px] bg-paper-2 px-3 py-2 text-[13px] text-ink-2">
                {it}
              </li>
            ))}
          </ul>
        </InspectorPanel>
      </div>
    </div>
  );
}
