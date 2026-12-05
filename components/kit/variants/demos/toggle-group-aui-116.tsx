"use client";

import { useState } from "react";
import { FilterChipGroup } from "@/components/kit/variants/toggle-group-aui-116";

const APPS = [
  { name: "Ledger sync", cat: "finance", by: "Astabyte", blurb: "Push paid invoices to your books every night." },
  { name: "Payroll export", cat: "finance", by: "Astabyte", blurb: "Monthly payroll as a CSV your bank accepts." },
  { name: "Team chat alerts", cat: "chat", by: "Astabyte", blurb: "Post new orders to a channel of your choice." },
  { name: "Ticket inbox", cat: "support", by: "Astabyte", blurb: "Turn customer emails into tickets with tags." },
  { name: "Shipping labels", cat: "commerce", by: "Kirim Labs", blurb: "Print labels and track parcels from an order." },
  { name: "Storefront", cat: "commerce", by: "Astabyte", blurb: "Sell your catalogue on a hosted page." },
  { name: "Calendar sync", cat: "productivity", by: "Astabyte", blurb: "Show deadlines in the calendar you already use." },
  { name: "Doc signing", cat: "productivity", by: "Teken", blurb: "Send quotes for a signature and file the PDF." },
  { name: "Ad spend import", cat: "marketing", by: "Astabyte", blurb: "Daily cost per campaign next to your revenue." },
];
const CATS = [
  { value: "finance", label: "Finance" },
  { value: "commerce", label: "Commerce" },
  { value: "productivity", label: "Productivity" },
  { value: "chat", label: "Chat" },
  { value: "support", label: "Support" },
  { value: "marketing", label: "Marketing" },
  { value: "analytics", label: "Analytics" },
  { value: "hr", label: "People" },
];

export default function Demo() {
  const [cats, setCats] = useState<string[]>(["finance"]);
  const options = CATS.map((c) => ({ ...c, count: APPS.filter((a) => a.cat === c.value).length }));
  const list = cats.length ? APPS.filter((a) => cats.includes(a.cat)) : APPS;
  return (
    <div className="flex min-h-[440px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[640px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)]">
        <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Integrations</p>
        <p className="mb-4 mt-0.5 text-[13px] text-mute">Connect Astabyte to the tools your team already uses.</p>
        <FilterChipGroup label="Category" options={options} value={cats} onChange={setCats} visible={6} />
        <p className="mt-4 text-[12.5px] text-mute" aria-live="polite">
          {list.length} {list.length === 1 ? "integration" : "integrations"}
        </p>
        <ul className="mt-2 grid gap-2 sm:grid-cols-2">
          {list.map((a) => (
            <li key={a.name} className="rounded-[10px] bg-paper-2/70 p-3">
              <p className="text-[13.5px] font-medium text-ink">{a.name}</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-ink-2">{a.blurb}</p>
              <p className="mt-1.5 text-[11.5px] text-mute">by {a.by}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
