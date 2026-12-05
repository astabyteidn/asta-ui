"use client";

import { useState } from "react";
import { SwitcherBreadcrumb, type SwitcherCrumb } from "@/components/kit/variants/breadcrumb-aui-109";

const LOGO = (
  <span aria-hidden className="flex h-5 w-5 items-center justify-center rounded-[5px] bg-ink text-[10px] font-semibold text-paper">
    A
  </span>
);

const START: SwitcherCrumb[] = [
  {
    kind: "Team",
    value: "astabyte",
    icon: LOGO,
    options: [
      { id: "astabyte", label: "Astabyte", meta: "Pro plan · 18 members" },
      { id: "studio", label: "Astabyte Studio", meta: "Free plan · 3 members" },
      { id: "labs", label: "Astabyte Labs", meta: "Team plan · 7 members" },
    ],
  },
  {
    kind: "Project",
    value: "design",
    options: [
      { id: "web", label: "astabyte-web", meta: "Next.js" },
      { id: "api", label: "astabyte-api", meta: "Rust" },
      { id: "design", label: "asta-design", meta: "Vite + Rust" },
      { id: "ui", label: "asta-ui", meta: "Next.js" },
      { id: "ai", label: "asta-ai", meta: "Go" },
      { id: "docs", label: "asta-docs", meta: "Static" },
      { id: "status", label: "asta-status", meta: "Static" },
    ],
  },
  {
    kind: "Environment",
    value: "prod",
    options: [
      { id: "prod", label: "Production", meta: "design.astabyte.com" },
      { id: "preview", label: "Preview", meta: "Every pull request" },
      { id: "dev", label: "Development", meta: "Local only" },
    ],
  },
];

export default function Demo() {
  const [items, setItems] = useState(START);
  const label = (i: number) => items[i].options.find((o) => o.id === items[i].value)?.label;

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[640px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <header className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 sm:px-4">
          <SwitcherBreadcrumb items={items} onSwitch={(i, id) => setItems((all) => all.map((c, k) => (k === i ? { ...c, value: id } : c)))} />
          <span className="hidden text-[12px] text-mute sm:block">Try the arrow keys</span>
        </header>
        <div className="p-5">
          <p className="text-[12.5px] text-mute">Deployments</p>
          <p className="mt-1 text-[18px] font-medium tracking-[-0.02em] text-ink">
            {label(1)} on {label(2)}
          </p>
          <ul className="mt-4 divide-y divide-line text-[13px]">
            {["Merge pull request #214", "Bump the editor to 0.18", "Fix the export dialog on Safari"].map((m, i) => (
              <li key={m} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0 truncate text-ink">{m}</span>
                <span className="shrink-0 text-mute">{["4m ago", "2h ago", "Yesterday"][i]}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[12.5px] text-mute">Team: {label(0)}</p>
        </div>
      </div>
    </div>
  );
}
