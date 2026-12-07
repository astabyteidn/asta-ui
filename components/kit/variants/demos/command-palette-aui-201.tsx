"use client";

import { useState } from "react";
import { ScopedSearch, type SearchItem } from "@/components/kit/variants/command-palette-aui-201";

const I = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const PAGE = I("M4 2h5.5L12.5 5v9h-8.5zM9.5 2v3h3");
const BOLT = I("M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z");
const USER = I("M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3.5 13.5c.6-2 2.3-3 4.5-3s3.9 1 4.5 3");
const HASH = I("M6 2.5 4.5 13.5M11.5 2.5 10 13.5M2.5 6h11M2 10h11");

const ITEMS: SearchItem[] = [
  { id: "p-billing", label: "Billing and invoices", scope: "page", keywords: "invoice payment card", icon: PAGE },
  { id: "p-members", label: "Team members", scope: "page", keywords: "invite people seats", icon: PAGE },
  { id: "p-keys", label: "API keys", scope: "page", keywords: "token developer", icon: PAGE },
  { id: "p-usage", label: "Usage this month", scope: "page", keywords: "requests limits", icon: PAGE },
  { id: "c-new", label: "Create project", scope: "command", hint: "N", icon: BOLT },
  { id: "c-invite", label: "Invite a teammate", scope: "command", hint: "I", icon: BOLT },
  { id: "c-theme", label: "Switch to dark theme", scope: "command", icon: BOLT },
  { id: "c-export", label: "Export invoices as CSV", scope: "command", icon: BOLT },
  { id: "c-rotate", label: "Rotate production key", scope: "command", icon: BOLT },
  { id: "u-rani", label: "Rani Putri", scope: "person", hint: "Design", icon: USER },
  { id: "u-dimas", label: "Dimas Arya", scope: "person", hint: "Engineering", icon: USER },
  { id: "u-nadia", label: "Nadia Halim", scope: "person", hint: "Product", icon: USER },
  { id: "u-bayu", label: "Bayu Pratama", scope: "person", hint: "Engineering", icon: USER },
  { id: "u-sekar", label: "Sekar Ayu", scope: "person", hint: "Support", icon: USER },
  { id: "j-checkout", label: "Checkout redesign", scope: "project", hint: "12 tasks", icon: HASH },
  { id: "j-pricing", label: "December pricing", scope: "project", hint: "5 tasks", icon: HASH },
  { id: "j-portal", label: "Partner portal", scope: "project", hint: "21 tasks", icon: HASH },
];

export default function Demo() {
  const [picked, setPicked] = useState<SearchItem | null>(null);

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[720px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <header className="flex items-center gap-3 border-b border-line px-3 py-2.5 sm:px-4">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[13px] font-semibold text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]">
            A
          </span>
          <ScopedSearch items={ITEMS} onSelect={setPicked} defaultRecent={["invoice", "rani"]} slashToFocus={false} placeholder="Search Astabyte" />
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] max-sm:hidden">
            RP
          </span>
        </header>
        <div className="px-5 py-6 sm:px-6">
          <p className="text-[12px] text-mute">Astabyte Studio</p>
          <h3 className="mt-1 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{picked ? picked.label : "Overview"}</h3>
          <p className="mt-1.5 max-w-[480px] text-pretty text-[13.5px] leading-relaxed text-ink-2" aria-live="polite">
            {picked
              ? `You opened a ${picked.scope === "page" ? "page" : picked.scope}. In your app this navigates or runs the command.`
              : "Type @ for people, # for projects or > for commands. In your app, / focuses the field."}
          </p>
          <dl className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-3">
            {[
              ["Requests this month", "1,284,310", "+12.4%"],
              ["Active projects", "14", "+2"],
              ["Spend", "Rp 4.860.000", "of Rp 6.000.000"],
            ].map(([l, v, d]) => (
              <div key={l} className="rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <dt className="text-[12px] text-mute">{l}</dt>
                <dd className="mt-1.5 whitespace-nowrap text-[20px] font-medium leading-none tracking-[-0.03em] text-ink tabular-nums">{v}</dd>
                <dd className="mt-1.5 text-[11.5px] tabular-nums text-mute">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
