"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { WhatsNewStackCard, type StackUpdate } from "@/components/kit/variants/whats-new-aui-086";

const UPDATES: StackUpdate[] = [
  { id: "views", tag: "New", title: "Shared views", summary: "Save a filtered table as a view and share it with your team.", date: "2 Dec" },
  { id: "search", tag: "Improved", title: "Search as you type", summary: "Results appear while you type, across projects, files and comments.", date: "28 Nov" },
  { id: "digest", tag: "New", title: "Monday digest", summary: "One email a week with what changed in the projects you follow.", date: "24 Nov" },
  { id: "csv", tag: "Fixed", title: "CSV export dates", summary: "Dates now export in your workspace time zone.", date: "21 Nov" },
];

const NAV = ["Home", "Projects", "Invoices", "Reports", "Settings"];

export default function Demo() {
  const [updates, setUpdates] = useState(UPDATES);
  const [round, setRound] = useState(0);
  const [note, setNote] = useState("Pick an update to read it.");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[640px] overflow-hidden max-sm:flex-col rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <aside className="flex min-h-[440px] w-[248px] shrink-0 flex-col bg-paper-2 p-3 shadow-[inset_-1px_0_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] max-sm:min-h-[400px] max-sm:w-full max-sm:shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <span aria-hidden className="grid h-6 w-6 place-items-center rounded-[6px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[11px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]">
              A
            </span>
            <span className="text-[13.5px] font-medium tracking-[-0.01em] text-ink">Astabyte Books</span>
          </div>
          <nav aria-label="Workspace" className="mt-3 flex flex-col gap-0.5">
            {NAV.map((n, i) => (
              <a
                key={n}
                href="#"
                onClick={(e) => e.preventDefault()}
                aria-current={i === 2 ? "page" : undefined}
                className="rounded-[7px] px-2 py-1.5 text-[13px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper/70 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current=page]:bg-paper aria-[current=page]:font-medium aria-[current=page]:text-ink aria-[current=page]:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
              >
                {n}
              </a>
            ))}
          </nav>
          <div className="mt-auto pt-6">
            <WhatsNewStackCard
              key={round}
              updates={updates}
              onOpen={(id) => setNote(`Opening “${UPDATES.find((u) => u.id === id)?.title}”.`)}
              onDismiss={(id) => setUpdates((l) => l.filter((u) => u.id !== id))}
              onDismissAll={() => setUpdates([])}
              onOpenAll={() => setNote("Opening the changelog.")}
            />
          </div>
        </aside>
        <main className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
          <div>
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Invoices</h3>
            <p className="mt-3 text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums whitespace-nowrap text-ink">
              <span className="mr-1 text-[0.55em] text-mute">Rp</span>18.420.000
            </p>
            <p className="mt-1.5 text-[12px] text-mute">Outstanding across 14 invoices</p>
            <p className="mt-4 text-[13px] text-ink-2" aria-live="polite">
              {note}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => {
              setUpdates(UPDATES);
              setRound((r) => r + 1);
              setNote("Pick an update to read it.");
            }}
          >
            Reset updates
          </Button>
        </main>
      </div>
    </div>
  );
}
