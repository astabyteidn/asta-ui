"use client";

import { useState } from "react";
import { JsonTree } from "@/components/kit/variants/tree-view-aui-171";

const EVENTS = [
  {
    id: "evt_8f2a19c4",
    type: "subscription.updated",
    status: "200 OK",
    data: {
      id: "evt_8f2a19c4",
      type: "subscription.updated",
      created: "2026-12-04T09:12:44Z",
      livemode: true,
      workspace: { id: "ws_astabyte", name: "Astabyte", seats: 24 },
      plan: { from: "starter", to: "team", interval: "month", amount: 2136000, currency: "IDR", limits: { seats: 50, storageGb: 200, apiCalls: null } },
      changedBy: { name: "Rani Putri", email: "rani@astabyte.com" },
      tags: ["upgrade", "self-serve"],
    },
  },
  {
    id: "evt_31bd07e2",
    type: "invoice.paid",
    status: "200 OK",
    data: {
      id: "evt_31bd07e2",
      type: "invoice.paid",
      created: "2026-12-01T00:04:10Z",
      livemode: true,
      invoice: { number: "INV-1042", total: 1240000, currency: "IDR", lines: [{ item: "Team plan", qty: 12, amount: 1068000 }, { item: "Extra storage 50 GB", qty: 1, amount: 172000 }], paidWith: "balance" },
      customer: { name: "Kopi Senja", email: "billing@kopisenja.id" },
    },
  },
];

export default function Demo() {
  const [i, setI] = useState(0);
  const [last, setLast] = useState<string | null>(null);
  const e = EVENTS[i];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[740px] grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-[200px_minmax(0,1fr)]">
        <div>
          <p className="mb-2 px-1 text-[12px] text-mute">Recent deliveries</p>
          <div role="radiogroup" aria-label="Webhook events" className="flex gap-0.5 rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:flex-col">
            {EVENTS.map((ev, k) => (
              <button
                key={ev.id}
                type="button"
                role="radio"
                aria-checked={k === i}
                onClick={() => setI(k)}
                className={`min-w-0 flex-1 rounded-[9px] px-3 py-2.5 text-left outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 ${k === i ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/60"}`}
              >
                <span className="block truncate font-mono text-[12px] text-ink">{ev.type}</span>
                <span className="mt-1 flex items-center gap-1.5 text-[11.5px] text-mute">
                  <span aria-hidden className="size-1.5 rounded-full bg-brand" />
                  {ev.status}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 hidden px-1 text-[12px] leading-relaxed text-mute sm:block" aria-live="polite">
            {last ? `Paste ${last} into a filter rule.` : "Focus a row and press C to copy its path."}
          </p>
        </div>
        <JsonTree key={e.id} data={e.data} label={`Payload · ${e.id}`} onCopyPath={setLast} />
      </div>
    </div>
  );
}
