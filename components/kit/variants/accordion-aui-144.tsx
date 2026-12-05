"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface SetupStep {
  id: string;
  title: string;
  description: ReactNode;
  /** Label of the main action, e.g. "Connect a domain". */
  action?: string;
  /** Rough time it takes, e.g. "2 min". */
  estimate?: string;
}

export interface SetupChecklistProps {
  steps?: SetupStep[];
  /** Ids of finished steps (controlled). */
  done?: string[];
  defaultDone?: string[];
  onDoneChange?: (done: string[]) => void;
  /** Called by a step's main action. */
  onAction?: (id: string) => void;
  /** Called by "Hide checklist" once every step is done. */
  onDismiss?: () => void;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui144-tick { from { stroke-dashoffset: 16 } to { stroke-dashoffset: 0 } }
@keyframes aui144-in { from { opacity: 0; transform: translateY(6px) scale(.98) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui144 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

const STEPS: SetupStep[] = [
  { id: "site", title: "Create your first site", description: "Pick a template or import from Git. You can change everything later.", action: "Create a site", estimate: "1 min" },
  { id: "domain", title: "Connect a custom domain", description: "Point a CNAME at edge.astabyte.com. We issue the certificate for you.", action: "Add a domain", estimate: "3 min" },
  { id: "team", title: "Invite your team", description: "Editors can publish, viewers can only comment. Viewers are free.", action: "Invite people", estimate: "1 min" },
  { id: "billing", title: "Add a payment method", description: "Your trial keeps running. We only charge when you pick a plan.", action: "Add a card", estimate: "2 min" },
];

/**
 * aui-144 · An onboarding checklist as an accordion. One step is open at a time with its action. Finishing a
 * step ticks it, folds it and opens the next unfinished one, the bar fills, and the last tick turns the card
 * into a short "you're set up".
 */
export function SetupChecklist({ steps = STEPS, done, defaultDone = ["site"], onDoneChange, onAction, onDismiss, title = "Set up your workspace", className }: SetupChecklistProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultDone);
  const finished = done ?? inner;
  const firstOpen = steps.find((s) => !finished.includes(s.id))?.id ?? null;
  const [open, setOpen] = useState<string | null>(firstOpen);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});

  const set = (next: string[]) => {
    if (done === undefined) setInner(next);
    onDoneChange?.(next);
  };

  const toggleDone = (id: string) => {
    const was = finished.includes(id);
    const next = was ? finished.filter((x) => x !== id) : [...finished, id];
    set(next);
    if (!was) {
      const after = steps.find((s, i) => i > steps.findIndex((x) => x.id === id) && !next.includes(s.id)) ?? steps.find((s) => !next.includes(s.id));
      setOpen(after?.id ?? null);
    }
  };

  const move = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? steps.length - 1 : -2;
    if (to === -2) return;
    e.preventDefault();
    triggers.current[steps[(to + steps.length) % steps.length].id]?.focus();
  };

  const count = steps.filter((s) => finished.includes(s.id)).length;
  const all = count === steps.length;
  const left = steps.filter((s) => !finished.includes(s.id)).length;

  const card = "w-full rounded-[14px] bg-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

  if (all) {
    return (
      <section className={cx("aui144 px-6 py-8 text-center", card, className)} role="status" style={{ animation: `aui144-in .5s ${EASE} both` }}>
        <style href="asta-accordion-aui-144" precedence="asta">
          {CSS}
        </style>
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_6px_color-mix(in_srgb,var(--color-brand)_12%,transparent)]">
          <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m3.5 8.5 3 3 6-7" strokeDasharray="16" style={{ animation: `aui144-tick .5s ${EASE} .15s both` }} />
          </svg>
        </span>
        <p className="mt-4 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">You&apos;re set up</p>
        <p className="mx-auto mt-1 max-w-[320px] text-pretty text-[13px] text-mute">All {steps.length} steps are done. The help menu has guides when you need them.</p>
        <div className="mt-5 flex justify-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => toggleDone(steps[steps.length - 1].id)}>
            Review steps
          </Button>
          {onDismiss && (
            <Button variant="solid" size="sm" onClick={onDismiss}>
              Hide checklist
            </Button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui144", card, className)}>
      <style href="asta-accordion-aui-144" precedence="asta">
        {CSS}
      </style>
      <header className="px-5 pb-5 pt-5 sm:px-6">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id={`${uid}-h`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <span className="shrink-0 text-[12px] tabular-nums text-mute" aria-live="polite">
            {count} of {steps.length} done
          </span>
        </div>
        <div className="mt-3.5 flex gap-1" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={count} aria-valuetext={`${count} of ${steps.length} steps done, ${left} left`}>
          {steps.map((s) => (
            <span key={s.id} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
              <span className={cx("absolute inset-0 origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]", finished.includes(s.id) ? "scale-x-100" : "scale-x-[0.001]")} />
            </span>
          ))}
        </div>
      </header>

      <ol className="border-t border-line px-2 py-2 sm:px-3">
        {steps.map((s, i) => {
          const ok = finished.includes(s.id);
          const on = open === s.id;
          const t = `${uid}-${s.id}-t`;
          const p = `${uid}-${s.id}-p`;
          return (
            <li key={s.id} data-state={on ? "open" : "closed"} className="group/step rounded-[10px] transition-[background-color,box-shadow] duration-200 data-[state=open]:bg-paper-2 data-[state=open]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <div className="flex items-center gap-3 px-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={ok}
                  aria-label={`${s.title}: ${ok ? "done" : "not done"}`}
                  onClick={() => toggleDone(s.id)}
                  className={cx(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full outline-none transition-[background-color,box-shadow,color] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50",
                    ok ? "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]" : "bg-paper text-mute shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_18%,transparent)] hover:text-ink hover:shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_45%,transparent)]",
                  )}
                >
                  {ok ? (
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m3.5 8.5 3 3 6-7" strokeDasharray="16" style={{ animation: `aui144-tick .35s ${EASE} both` }} />
                    </svg>
                  ) : (
                    <span className="text-[11px] font-medium tabular-nums" aria-hidden>
                      {i + 1}
                    </span>
                  )}
                </button>
                <h3 className="min-w-0 flex-1">
                <button
                  id={t}
                  ref={(el) => {
                    triggers.current[s.id] = el;
                  }}
                  type="button"
                  aria-expanded={on}
                  aria-controls={p}
                  onClick={() => setOpen(on ? null : s.id)}
                  onKeyDown={(e) => move(e, i)}
                  className="flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-[8px] py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <span className={cx("truncate text-[14px] tracking-[-0.01em]", ok ? "text-mute line-through decoration-1" : "font-medium text-ink")}>{s.title}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    {s.estimate && !ok && <span className="rounded-[6px] bg-paper px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] max-[380px]:hidden">{s.estimate}</span>}
                    <svg viewBox="0 0 16 16" className="h-4 w-4 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-data-[state=open]/step:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                      <path d="m4 6 4 4 4-4" />
                    </svg>
                  </span>
                </button>
                </h3>
              </div>
              <div
                id={p}
                role="region"
                aria-labelledby={t}
                inert={!on}
                // perf-ok: an accordion panel. The row eases from 0fr to 1fr, so nothing is measured.
                className="grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
                style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className={cx("pb-4 pl-12 pr-4 transition-opacity duration-300", on ? "opacity-100" : "opacity-0")}>
                    <p className="text-pretty text-[13.5px] leading-relaxed text-ink-2">{s.description}</p>
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {s.action && !ok && (
                        <Button variant="solid" size="sm" onClick={() => onAction?.(s.id)}>
                          {s.action}
                        </Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => toggleDone(s.id)}>
                        {ok ? "Mark as not done" : "Mark as done"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default SetupChecklist;
