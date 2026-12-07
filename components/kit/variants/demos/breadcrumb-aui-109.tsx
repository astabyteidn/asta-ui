"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { SwitcherBreadcrumb, type SwitcherCrumb } from "@/components/kit/variants/breadcrumb-aui-109";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const LOGO = (
  <span aria-hidden className="flex h-5 w-5 items-center justify-center rounded-[6px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[10px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.16)]">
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

const DEPLOYS = [
  { sha: "e3a91c0", msg: "Merge pull request #214", who: "Rani Putri", when: "4m ago", live: true },
  { sha: "7b20f4d", msg: "Bump the editor to 0.18", who: "Dimas Arya", when: "2h ago", live: false },
  { sha: "c58e1a2", msg: "Fix the export dialog on Safari", who: "Nadia Rahma", when: "Yesterday", live: false },
];

export default function Demo() {
  const [items, setItems] = useState(START);
  const label = (i: number) => items[i].options.find((o) => o.id === items[i].value)?.label;

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[640px] ${CARD}`}>
        <header className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5 sm:px-4">
          <SwitcherBreadcrumb items={items} onSwitch={(i, id) => setItems((all) => all.map((c, k) => (k === i ? { ...c, value: id } : c)))} />
          <span aria-hidden className="hidden h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-[11px] font-medium text-on-brand sm:grid">
            RP
          </span>
        </header>
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] text-mute">Deployments · {label(0)}</p>
              <p className="mt-1 text-balance text-[20px] font-medium tracking-[-0.025em] text-ink">
                {label(1)} <span className="text-mute">on</span> {label(2)}
              </p>
            </div>
            <Button size="sm" variant="solid">
              Deploy now
            </Button>
          </div>
          <ul className="-mx-2 mt-4">
            {DEPLOYS.map((d) => (
              <li key={d.sha} className="flex min-h-[52px] items-center gap-3 rounded-[10px] px-2 transition-[background-color] duration-150 hover:bg-paper-2/70">
                <span className="w-[62px] shrink-0 font-mono text-[12px] text-mute">{d.sha}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] text-ink">{d.msg}</span>
                  <span className="block truncate text-[12px] text-mute">
                    {d.who} · {d.when}
                  </span>
                </span>
                {d.live && (
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
                    Live
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
