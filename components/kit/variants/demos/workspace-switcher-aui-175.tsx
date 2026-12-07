"use client";

import { useState } from "react";
import { WorkspaceRail, type RailWorkspace } from "@/components/kit/variants/workspace-switcher-aui-175";

const START: RailWorkspace[] = [
  { id: "astabyte", name: "Astabyte", unread: 3 },
  { id: "studio", name: "Studio Rani", unread: true },
  { id: "kopi", name: "Kopi Senja", unread: 12 },
  { id: "ops", name: "Ops Night Shift", muted: true, unread: true },
];
const CHANNELS: Record<string, string[]> = {
  astabyte: ["general", "design-review", "releases", "random"],
  studio: ["clients", "moodboards", "invoices"],
  kopi: ["orders", "suppliers", "weekend-shift", "menu-ideas"],
  ops: ["alerts", "handover"],
};

export default function Demo() {
  const [list, setList] = useState(START);
  const [ws, setWs] = useState("astabyte");
  const current = list.find((w) => w.id === ws)!;
  const channels = CHANNELS[ws] ?? ["general"];

  return (
    <div className="flex min-h-[440px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex h-[400px] w-full max-w-[640px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <WorkspaceRail
          className="rounded-l-[14px]"
          workspaces={list}
          value={ws}
          onChange={(id) => {
            setWs(id);
            setList((l) => l.map((w) => (w.id === id ? { ...w, unread: undefined } : w)));
          }}
          onCreate={() => {
            const n = list.length - START.length + 1;
            const id = `new-${n}`;
            setList((l) => [...l, { id, name: `New workspace ${n}` }]);
            setWs(id);
          }}
        />
        <aside className="w-[176px] shrink-0 border-r border-line px-3 py-4 max-sm:hidden">
          <p className="truncate px-2 text-[14px] font-medium tracking-[-0.01em] text-ink">{current.name}</p>
          <p className="mt-0.5 px-2 text-[12px] tabular-nums text-mute">{channels.length} channels</p>
          <ul className="mt-4 space-y-0.5">
            {channels.map((c, i) => (
              <li key={c} className={i === 0 ? "flex h-8 items-center gap-1.5 truncate rounded-[8px] bg-paper-2 px-2 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" : "flex h-8 items-center gap-1.5 truncate px-2 text-[13px] text-ink-2"}>
                <span aria-hidden className="text-mute">#</span>
                {c}
              </li>
            ))}
          </ul>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">
          <p className="flex h-12 shrink-0 items-center gap-1.5 border-b border-line px-5 text-[13.5px] font-medium tracking-[-0.005em] text-ink">
            <span aria-hidden className="text-mute">#</span>
            {channels[0]}
          </p>
          <div className="flex-1 space-y-4 px-5 py-4">
            {["Morning! Standup moved to 10:00 today.", "Shipped the new invoice template, take a look.", "Can someone check the staging deploy?"].map((m, i) => (
              <div key={m} className="flex gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{["NP", "DA", "RP"][i]}</span>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-ink">
                    {["Nadia Putri", "Dimas Arya", "Rani Putri"][i]} <span className="ml-1 text-[11.5px] font-normal tabular-nums text-mute">{["09:02", "09:40", "10:15"][i]}</span>
                  </p>
                  <p className="text-pretty text-[13.5px] leading-relaxed text-ink-2">{m}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="px-5 pb-4 text-[12px] text-mute">Hover a tile for its name. ↑ ↓ move between workspaces.</p>
        </main>
      </div>
    </div>
  );
}
