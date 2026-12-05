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
      <div className="flex h-[400px] w-full max-w-[640px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)]">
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
        <aside className="w-[170px] shrink-0 border-r border-line p-3 max-sm:hidden">
          <p className="truncate px-2 text-[14px] font-medium text-ink">{current.name}</p>
          <p className="px-2 text-[12px] text-mute">{channels.length} channels</p>
          <ul className="mt-3 space-y-0.5">
            {channels.map((c, i) => (
              <li key={c} className={i === 0 ? "rounded-[7px] bg-paper-2 px-2 py-1.5 text-[13px] font-medium text-ink" : "px-2 py-1.5 text-[13px] text-ink-2"}>
                # {c}
              </li>
            ))}
          </ul>
        </aside>
        <main className="flex min-w-0 flex-1 flex-col">
          <p className="border-b border-line px-4 py-3 text-[13.5px] font-medium text-ink"># {channels[0]}</p>
          <div className="flex-1 space-y-3 p-4">
            {["Morning! Standup moved to 10:00 today.", "Shipped the new invoice template, take a look.", "Can someone check the staging deploy?"].map((m, i) => (
              <div key={m} className="flex gap-2.5">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink">{["NP", "DA", "RP"][i]}</span>
                <p className="text-[13px] leading-relaxed text-ink-2">{m}</p>
              </div>
            ))}
          </div>
          <p className="px-4 pb-3 text-[12px] text-mute">Hover a tile for its name. ↑ ↓ move between workspaces.</p>
        </main>
      </div>
    </div>
  );
}
