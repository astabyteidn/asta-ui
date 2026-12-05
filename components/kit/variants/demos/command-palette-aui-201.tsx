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
      <div className="w-full max-w-[720px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]">
        <header className="flex items-center gap-3 border-b border-line px-3 py-2.5 sm:px-4">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-ink text-[14px] font-semibold text-paper">
            A
          </span>
          <ScopedSearch items={ITEMS} onSelect={setPicked} defaultRecent={["invoice", "rani"]} slashToFocus={false} placeholder="Search Astabyte" />
        </header>
        <div className="min-h-[300px] px-5 py-6">
          <p className="text-[12px] text-mute">Astabyte Studio</p>
          <h3 className="mt-1 text-[20px] tracking-[-0.02em] text-ink">{picked ? picked.label : "Overview"}</h3>
          <p className="mt-2 max-w-[460px] text-[13.5px] leading-relaxed text-ink-2" aria-live="polite">
            {picked
              ? `You opened a ${picked.scope === "page" ? "page" : picked.scope}. In your app this navigates or runs the command.`
              : "Click the search field. Type @ for people, # for projects or > for commands. In your app, / focuses it (off here, the docs use /)."}
          </p>
        </div>
      </div>
    </div>
  );
}
