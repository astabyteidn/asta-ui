"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { InspectorPanel } from "@/components/kit/variants/drawer-aui-157";

type Status = "Paid" | "Refunded" | "Pending";

const ORDERS: { id: string; who: string; city: string; total: number; status: Status; items: [string, number][]; at: string }[] = [
  { id: "ORD-2041", who: "Rani Putri", city: "Bandung", total: 1_240_000, status: "Paid", items: [["Growth plan · 1 year", 1_080_000], ["Extra seats × 4", 160_000]], at: "Today, 09:12" },
  { id: "ORD-2040", who: "Dimas Arya", city: "Surabaya", total: 468_000, status: "Refunded", items: [["Starter plan · 3 months", 468_000]], at: "Today, 08:40" },
  { id: "ORD-2039", who: "Nadia Rahma", city: "Jakarta", total: 3_120_000, status: "Paid", items: [["Scale plan · 1 year", 2_640_000], ["Priority support", 480_000]], at: "Yesterday, 17:05" },
  { id: "ORD-2038", who: "Bayu Saputra", city: "Yogyakarta", total: 156_000, status: "Pending", items: [["Extra seat × 1", 156_000]], at: "Yesterday, 11:30" },
  { id: "ORD-2037", who: "Sari Wulandari", city: "Medan", total: 936_000, status: "Paid", items: [["Growth plan · 3 months", 936_000]], at: "2 Dec, 14:22" },
];

const idr = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const initials = (n: string) => n.split(" ").map((w) => w[0]).join("").slice(0, 2);

function Badge({ status }: { status: Status }) {
  const paid = status === "Paid";
  return (
    <span
      className={
        "inline-flex items-center gap-1.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium " +
        (paid ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")
      }
    >
      <span className={"size-1.5 rounded-full " + (paid ? "bg-brand" : status === "Pending" ? "bg-mute" : "border border-mute")} aria-hidden />
      {status}
    </span>
  );
}

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const o = ORDERS[i];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="relative h-[440px] w-full max-w-[720px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-end justify-between px-5 pb-3 pt-5">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Orders</p>
            <p className="mt-0.5 text-[13px] text-mute">{ORDERS.length} this week · {idr(ORDERS.reduce((a, r) => a + r.total, 0))}</p>
          </div>
        </div>
        <ul className="px-2">
          {ORDERS.map((r, j) => (
            <li key={r.id}>
              <button
                type="button"
                aria-current={open && j === i ? "true" : undefined}
                onClick={() => {
                  setI(j);
                  setOpen(true);
                }}
                className="flex h-[52px] w-full items-center gap-3 rounded-[10px] px-3 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current]:bg-[color-mix(in_srgb,var(--color-brand)_7%,transparent)]"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  {initials(r.who)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{r.who}</span>
                  <span className="block font-mono text-[11.5px] text-mute">{r.id}</span>
                </span>
                <span className="hidden w-[92px] shrink-0 sm:block">
                  <Badge status={r.status} />
                </span>
                <span className="shrink-0 whitespace-nowrap text-right text-[13.5px] tabular-nums text-ink">{idr(r.total)}</span>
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
              <span className="font-mono text-[12px]">{o.id}</span> · {o.city} · {o.at}
            </>
          }
          position={`${i + 1} of ${ORDERS.length}`}
          onPrev={i > 0 ? () => setI(i - 1) : undefined}
          onNext={i < ORDERS.length - 1 ? () => setI(i + 1) : undefined}
          footer={
            <>
              <Button variant="outline" size="sm" className="flex-1">
                Email receipt
              </Button>
              <Button variant="solid" size="sm" className="flex-1" disabled={o.status !== "Paid"}>
                Refund order
              </Button>
            </>
          }
        >
          <div className="rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <div className="flex items-center justify-between">
              <span className="text-[12px] text-mute">Total</span>
              <Badge status={o.status} />
            </div>
            <p className="mt-2 whitespace-nowrap text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">
              <span className="mr-1 text-[0.55em] text-mute">Rp</span>
              {o.total.toLocaleString("id-ID")}
            </p>
          </div>
          <p className="mt-5 text-[12px] text-mute">Items</p>
          <ul className="mt-1">
            {o.items.map(([it, price]) => (
              <li key={it} className="flex items-center justify-between gap-4 border-b border-line py-2.5 last:border-0">
                <span className="min-w-0 text-[13.5px] text-ink-2">{it}</span>
                <span className="shrink-0 whitespace-nowrap text-[13px] tabular-nums text-ink">{idr(price)}</span>
              </li>
            ))}
          </ul>
        </InspectorPanel>
      </div>
    </div>
  );
}
