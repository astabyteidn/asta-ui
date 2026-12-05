"use client";

import { useState } from "react";
import { AccountMenu, accountIcons, type AccountTheme } from "@/components/kit/variants/dropdown-menu-aui-142";

const WORKSPACES = [
  { id: "studio", name: "Astabyte Studio", meta: "Pro · 12 members" },
  { id: "labs", name: "Astabyte Labs", meta: "Free · 3 members" },
  { id: "kopi", name: "Kopi Kita x Astabyte", meta: "Guest · 2 projects" },
];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [ws, setWs] = useState("studio");
  const [theme, setTheme] = useState<AccountTheme>("system");
  const [note, setNote] = useState("Open the menu from your avatar.");
  const name = WORKSPACES.find((w) => w.id === ws)?.name;

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[640px] overflow-visible rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]">
        <header className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 sm:px-4">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="grid h-7 w-7 place-items-center rounded-[7px] bg-ink text-[13px] font-semibold text-paper">
              A
            </span>
            <nav aria-label="Main" className="flex gap-1 text-[13px] max-sm:hidden">
              {["Projects", "Docs", "Reports"].map((l, i) => (
                <a key={l} href="#" onClick={(e) => e.preventDefault()} aria-current={i === 0 ? "page" : undefined} className="rounded-[6px] px-2 py-1 text-ink-2 outline-none hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current=page]:text-ink">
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
        <div className="px-4 py-8 sm:px-6">
          <p className="text-[12px] text-mute">{name}</p>
          <h3 className="mt-1 text-[20px] tracking-[-0.02em] text-ink">Projects</h3>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {["Checkout redesign", "December pricing", "Partner portal", "Help centre"].map((p) => (
              <div key={p} className="rounded-[10px] bg-paper-2/70 px-3 py-3 text-[13px] text-ink-2">
                {p}
              </div>
            ))}
          </div>
          <p className="mt-5 text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
        </div>
      </div>
    </div>
  );
}
