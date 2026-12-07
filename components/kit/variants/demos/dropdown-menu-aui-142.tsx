"use client";

import { useState } from "react";
import { AccountMenu, accountIcons, type AccountTheme } from "@/components/kit/variants/dropdown-menu-aui-142";

const WORKSPACES = [
  { id: "studio", name: "Astabyte Studio", meta: "Pro · 12 members" },
  { id: "labs", name: "Astabyte Labs", meta: "Free · 3 members" },
  { id: "kopi", name: "Kopi Kita x Astabyte", meta: "Guest · 2 projects" },
];

const PROJECTS = [
  { name: "Checkout redesign", meta: "Rani Putri · due 12 Dec", done: 72 },
  { name: "December pricing", meta: "Dimas Arya · due 18 Dec", done: 40 },
  { name: "Partner portal", meta: "Sekar Ayu · due 9 Jan", done: 18 },
  { name: "Help centre", meta: "Bayu Pratama · shipped 2 Dec", done: 100 },
];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [ws, setWs] = useState("studio");
  const [theme, setTheme] = useState<AccountTheme>("system");
  const [note, setNote] = useState("Synced 2 min ago.");
  const name = WORKSPACES.find((w) => w.id === ws)?.name;

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[640px] overflow-visible rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <header className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="grid h-7 w-7 place-items-center rounded-[8px] bg-ink text-[13px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
              A
            </span>
            <nav aria-label="Main" className="flex gap-1 text-[13px] max-sm:hidden">
              {["Projects", "Docs", "Reports"].map((l, i) => (
                <a key={l} href="#" onClick={(e) => e.preventDefault()} aria-current={i === 0 ? "page" : undefined} className="rounded-[7px] px-2.5 py-1.5 text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2/70 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current=page]:bg-paper-2 aria-[current=page]:font-medium aria-[current=page]:text-ink">
                  {l}
                </a>
              ))}
            </nav>
          </div>
          <AccountMenu
            workspaces={WORKSPACES}
            workspace={ws}
            onWorkspaceChange={async (id) => {
              await wait(900);
              setWs(id);
              setNote(`Switched to ${WORKSPACES.find((w) => w.id === id)?.name}.`);
            }}
            theme={theme}
            onThemeChange={(t) => {
              setTheme(t);
              setNote(`Theme set to ${t}.`);
            }}
            links={[
              { label: "Profile", icon: accountIcons.profile, onSelect: () => setNote("Opened Profile.") },
              { label: "Settings", icon: accountIcons.settings, shortcut: "⌘,", onSelect: () => setNote("Opened Settings.") },
              { label: "Billing", icon: accountIcons.billing, onSelect: () => setNote("Opened Billing.") },
            ]}
            onSignOut={() => setNote("Signed out. (Demo, you're still here.)")}
          />
        </header>
        <div className="px-5 py-6 sm:px-6">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[12px] text-mute">{name}</p>
              <h3 className="mt-0.5 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Projects</h3>
            </div>
            <p className="shrink-0 text-[12px] text-mute" aria-live="polite">
              {note}
            </p>
          </div>
          <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
            {PROJECTS.map((p) => (
              <li key={p.name} className="rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{p.name}</p>
                  <span className="shrink-0 text-[11.5px] tabular-nums text-mute">{p.done}%</span>
                </div>
                <p className="mt-0.5 text-[12px] text-mute">{p.meta}</p>
                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
                  <div className="h-full w-full origin-left rounded-full bg-brand" style={{ transform: `scaleX(${p.done / 100})` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
