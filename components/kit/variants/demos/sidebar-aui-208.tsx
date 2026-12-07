"use client";

import { useState } from "react";
import { RailPanelSidebar, type RailApp } from "@/components/kit/variants/sidebar-aui-208";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const DOC = icon("M7 3.5h7l4 4v13H7ZM14 3.5v4h4");
const HASH = icon("M9 4 7.5 20M16.5 4 15 20M4.5 9h15M4 15h15");

const APPS: RailApp[] = [
  {
    id: "inbox",
    label: "Inbox",
    badge: 4,
    icon: icon("M3.5 13.5 6 5.5h12l2.5 8v5h-17ZM3.5 13.5H8l1.5 2.5h5l1.5-2.5h4.5"),
    pages: [
      { id: "all", label: "All messages", badge: 4, icon: icon("M3.5 13.5 6 5.5h12l2.5 8v5h-17Z") },
      { id: "mentions", label: "Mentions", badge: 2, icon: icon("M16 12a4 4 0 1 1-1.2-2.8M16 9v4.5a2 2 0 0 0 4 0V12a8 8 0 1 0-3.2 6.4") },
      { id: "assigned", label: "Assigned to me", icon: icon("M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0") },
      { id: "archive", label: "Archive", icon: icon("M3.5 5h17v3.5h-17ZM5 8.5v10h14v-10M10 12h4") },
    ],
  },
  {
    id: "docs",
    label: "Docs",
    icon: DOC,
    pages: [
      { id: "home", label: "Team home", icon: icon("M4 10.5 12 4l8 6.5M6 9v10.5h12V9") },
      {
        id: "eng",
        label: "Engineering",
        children: [
          { id: "rfc", label: "RFC: billing v2", icon: DOC },
          { id: "oncall", label: "On-call guide", icon: DOC },
          { id: "deploy", label: "Deploy checklist", icon: DOC },
        ],
      },
      {
        id: "design",
        label: "Design",
        children: [
          { id: "tokens", label: "Colour tokens", icon: DOC },
          { id: "voice", label: "Voice and tone", icon: DOC },
        ],
      },
      { id: "trash", label: "Trash", icon: icon("M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5") },
    ],
  },
  {
    id: "chat",
    label: "Channels",
    badge: 12,
    icon: icon("M4.5 5.5h15v10h-9l-4 3.5v-3.5h-2Z"),
    pages: [
      { id: "general", label: "general", icon: HASH, badge: 12 },
      { id: "studio", label: "studio", icon: HASH },
      { id: "launch", label: "launch-q1", icon: HASH },
      { id: "random", label: "random", icon: HASH },
    ],
  },
  {
    id: "insights",
    label: "Insights",
    icon: icon("M4.5 19.5V10M10 19.5V4.5M15.5 19.5v-7M21 19.5h-18"),
    pages: [
      { id: "overview", label: "Overview", icon: icon("M4.5 4.5h6v6h-6ZM13.5 4.5h6v6h-6ZM4.5 13.5h6v6h-6ZM13.5 13.5h6v6h-6Z") },
      { id: "funnels", label: "Funnels", icon: icon("M4 5h16l-6 7.5v6l-4 1.5v-7.5Z") },
      { id: "retention", label: "Retention", icon: icon("M4.5 18.5c3-6 6-9 15-13M14 5.5h5.5V11") },
    ],
  },
];

export default function Demo() {
  const [app, setApp] = useState("docs");
  const [page, setPage] = useState("rfc");
  const [open, setOpen] = useState(true);
  const a = APPS.find((x) => x.id === app)!;
  const all = a.pages.flatMap((p) => [p, ...(p.children ?? [])]);
  const p = all.find((x) => x.id === page);

  return (
    <div className="flex min-h-[560px] w-full items-center justify-center p-3 sm:p-8">
      <div className="flex h-[520px] w-full max-w-[880px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <RailPanelSidebar
          className="shrink-0"
          apps={APPS}
          app={app}
          onAppChange={(id) => {
            setApp(id);
            setPage(APPS.find((x) => x.id === id)!.pages[0].id);
          }}
          page={page}
          onNavigate={setPage}
          panelOpen={open}
          onPanelOpenChange={setOpen}
          logo={<span className="grid h-8 w-8 place-items-center rounded-[8px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[13px] font-semibold text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]">A</span>}
          railFooter={
            <button type="button" aria-label="Account, Rani Putri" className="mt-1 grid h-8 w-8 place-items-center rounded-full bg-paper text-[11px] font-medium text-ink-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] outline-none transition-transform duration-150 active:scale-95 focus-visible:ring-2 focus-visible:ring-brand/50">
              RP
            </button>
          }
          panelAction={
            <button type="button" aria-label={`New in ${a.label}`} className="grid h-7 w-7 place-items-center rounded-[7px] bg-paper text-ink-2 shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[color,transform] duration-150 hover:text-ink active:scale-95 focus-visible:ring-2 focus-visible:ring-brand/50">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M12 4v16" />
                <path d="M4 12h16" />
              </svg>
            </button>
          }
        />
        <main className={`min-w-0 flex-1 flex-col overflow-y-auto p-6 sm:flex sm:p-8 ${open ? "hidden" : "flex"}`}>
          <p className="text-[12px] text-mute">
            {a.label}
            {p ? ` / ${p.label}` : ""}
          </p>
          <h2 className="mt-1 text-balance text-[22px] font-normal tracking-[-0.025em] text-ink">{p?.label ?? a.label}</h2>
          <div className="mt-3 flex items-center gap-2 text-[12px] text-mute">
            <span className="flex -space-x-1.5" aria-hidden>
              {["RP", "DA", "NH"].map((x) => (
                <span key={x} className="grid h-6 w-6 place-items-center rounded-full bg-paper-2 text-[10px] font-medium text-ink-2 shadow-[0_0_0_2px_var(--color-paper)]">
                  {x}
                </span>
              ))}
            </span>
            Edited by Rani Putri · 2 hours ago
          </div>
          <p className="mt-5 max-w-[520px] text-pretty text-[13.5px] leading-relaxed text-ink-2">
            Billing v2 moves invoices to one ledger per workspace. Seats, usage and add-ons post as line items, so a mid-month upgrade shows up as a single prorated row instead of a second invoice.
          </p>
          <div className="mt-4 max-w-[520px] rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <p className="text-[12px] text-mute">Open questions</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-[13px] text-ink-2">
              <li>Do annual plans keep a separate invoice?</li>
              <li>Who approves credits above Rp 5.000.000?</li>
            </ul>
          </div>
          <p className="mt-auto pt-6 text-[12px] text-mute">Pick the current app on the rail again to fold the panel.</p>
        </main>
      </div>
    </div>
  );
}
