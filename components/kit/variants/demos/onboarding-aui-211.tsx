"use client";

import { useState } from "react";
import { ProductTour, type TourStep } from "@/components/kit/variants/onboarding-aui-211";

const STEPS: TourStep[] = [
  { id: "nav", title: "Your projects live here", body: "Every board, doc and file sits under a project. Pin the ones you open daily.", target: '[data-tour="nav"]' },
  { id: "search", title: "Find anything fast", body: "Search covers projects, people and comments. Press / from anywhere.", target: '[data-tour="search"]' },
  { id: "new", title: "Start a project", body: "Pick a template or start blank. You can invite people later.", target: '[data-tour="new"]' },
  { id: "me", title: "Settings and billing", body: "Change your plan, download invoices and manage members from here.", target: '[data-tour="me"]' },
];

const PROJECTS = ["Website refresh", "Q1 campaign", "Mobile app", "Brand kit"];

export default function Demo() {
  const [open, setOpen] = useState(true);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState("");

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      <div className="relative w-full max-w-[680px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span className="text-[14px] font-medium tracking-[-0.01em] text-ink">Astabyte</span>
          <div data-tour="search" className="ml-auto flex h-8 w-full max-w-[220px] items-center gap-2 rounded-[8px] bg-paper-2 px-2.5 text-[12.5px] text-mute">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
              <circle cx="7" cy="7" r="4.5" />
              <path d="m10.5 10.5 3 3" />
            </svg>
            Search
            <kbd className="ml-auto font-mono text-[11px]">/</kbd>
          </div>
          <span data-tour="me" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-[11.5px] font-medium text-paper">
            NP
          </span>
        </div>
        <div className="flex min-h-[340px]">
          <nav data-tour="nav" aria-label="Projects" className="hidden w-[170px] shrink-0 border-r border-line p-3 sm:block">
            <p className="mb-2 px-2 text-[11.5px] text-mute">Projects</p>
            {PROJECTS.map((p, i) => (
              <p key={p} className={`rounded-[7px] px-2 py-1.5 text-[13px] ${i === 0 ? "bg-paper-2 font-medium text-ink" : "text-ink-2"}`}>
                {p}
              </p>
            ))}
          </nav>
          <main className="flex-1 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Website refresh</p>
              <span data-tour="new" className="inline-flex h-8 items-center rounded-[8px] bg-brand px-3 text-[12.5px] font-medium text-on-brand">
                New project
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {["Homepage copy", "Pricing table", "Hero image", "Launch checklist"].map((t) => (
                <div key={t} className="rounded-[10px] p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]">
                  <p className="text-[12.5px] font-medium text-ink">{t}</p>
                  <p className="mt-1 text-[11.5px] text-mute">Edited today</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <p className="text-[12.5px] text-mute" role="status">
                {msg}
              </p>
              {!open && (
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setOpen(true);
                    setMsg("");
                  }}
                  className="h-8 rounded-[8px] bg-paper-2 px-3 text-[12.5px] font-medium text-ink outline-none hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  Replay the tour
                </button>
              )}
            </div>
          </main>
        </div>
        {open && (
          <ProductTour
            steps={STEPS}
            step={step}
            onStepChange={setStep}
            onSkip={() => {
              setOpen(false);
              setMsg("Tour skipped.");
            }}
            onFinish={() => {
              setOpen(false);
              setMsg("You're set. Open a project to start.");
            }}
          />
        )}
      </div>
    </div>
  );
}
