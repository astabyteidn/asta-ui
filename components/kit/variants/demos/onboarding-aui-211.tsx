"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="relative w-full max-w-[680px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-[7px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-[12px] font-semibold text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_rgb(0_0_0/0.2)]">A</span>
          <span className="text-[14px] font-medium tracking-[-0.01em] text-ink max-[420px]:hidden">Astabyte</span>
          <div data-tour="search" className="ml-auto flex h-8 w-full max-w-[220px] items-center gap-2 rounded-[8px] bg-paper-2 px-2.5 text-[12.5px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="10.75" cy="10.75" r="6.75" />
              <path d="m15.75 15.75 4.75 4.75" />
            </svg>
            Search
            <kbd className="ml-auto grid h-5 min-w-5 place-items-center rounded-[5px] bg-paper px-1 font-sans text-[11px] text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">/</kbd>
          </div>
          <span data-tour="me" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
            NP
          </span>
        </div>
        <div className="flex min-h-[340px]">
          <nav data-tour="nav" aria-label="Projects" className="hidden w-[176px] shrink-0 bg-paper-2/50 p-3 shadow-[inset_-1px_0_0_var(--color-line)] sm:block">
            <p className="mb-1.5 px-2 text-[12px] text-mute">Projects</p>
            {PROJECTS.map((p, i) => (
              <p key={p} className={`rounded-[7px] px-2 py-1.5 text-[13px] ${i === 0 ? "bg-paper font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-ink-2"}`}>
                {p}
              </p>
            ))}
          </nav>
          <main className="flex-1 p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">Website refresh</p>
                <p className="text-[12px] text-mute">4 pages · due 19 Dec</p>
              </div>
              <Button data-tour="new" variant="accent" size="sm">
                New project
              </Button>
            </div>
            <div className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
              {[["Homepage copy", "Rani · 2h ago"], ["Pricing table", "Dimas · today"], ["Hero image", "Sekar · today"], ["Launch checklist", "You · 1d ago"]].map(([t, m]) => (
                <div key={t} className="rounded-[10px] bg-paper-2 p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  <p className="truncate text-[13px] font-medium tracking-[-0.005em] text-ink">{t}</p>
                  <p className="mt-1 truncate text-[11.5px] text-mute">{m}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <p className="text-[12.5px] text-mute" role="status">
                {msg}
              </p>
              {!open && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStep(0);
                    setOpen(true);
                    setMsg("");
                  }}
                >
                  Replay the tour
                </Button>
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
