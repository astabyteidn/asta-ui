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
      <div className="flex h-[520px] w-full max-w-[880px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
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
          logo={<span className="grid h-8 w-8 place-items-center rounded-[8px] bg-ink text-[13px] font-semibold text-paper">A</span>}
          railFooter={
            <button type="button" aria-label="Account, Rani Putri" className="mt-1 grid h-8 w-8 place-items-center rounded-full bg-paper text-[11px] font-semibold text-ink shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
              RP
            </button>
          }
          panelAction={
            <button type="button" aria-label={`New in ${a.label}`} className="grid h-8 w-8 place-items-center rounded-[7px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          }
        />
        <main className={`min-w-0 flex-1 flex-col p-6 sm:flex ${open ? "hidden" : "flex"}`}>
          <p className="text-[12.5px] text-mute">
            {a.label}
            {p ? ` / ${p.label}` : ""}
          </p>
          <h2 className="mt-1 text-[22px] font-normal tracking-[-0.025em] text-ink">{p?.label ?? a.label}</h2>
          <div className="mt-5 flex flex-col gap-2.5" aria-hidden>
            {[92, 78, 85, 60, 88, 70].map((w, i) => (
              <span key={i} className="h-2.5 rounded-full bg-paper-2" style={{ width: `${w}%` }} />
            ))}
          </div>
          <p className="mt-auto pt-6 text-[12.5px] text-mute">Pick the current app on the rail again to fold the panel.</p>
        </main>
      </div>
    </div>
  );
}
