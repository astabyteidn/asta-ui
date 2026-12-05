"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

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

  const card = "w-full rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]";

  if (all) {
    return (
      <section className={cx("aui144 p-6 text-center", card, className)} role="status" style={{ animation: `aui144-in .5s ${EASE} both` }}>
        <style href="asta-accordion-aui-144" precedence="asta">
          {CSS}
        </style>
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-brand text-on-brand">
          <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m3.5 8.5 3 3 6-7" strokeDasharray="16" style={{ animation: `aui144-tick .5s ${EASE} .15s both` }} />
          </svg>
        </span>
        <p className="mt-3 text-[15px] font-medium text-ink">You&apos;re set up</p>
        <p className="mt-1 text-[13px] text-mute">All {steps.length} steps are done. The help menu has guides when you need them.</p>
        <div className="mt-4 flex justify-center gap-2">
          <button type="button" onClick={() => toggleDone(steps[steps.length - 1].id)} className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
            Review steps
          </button>
          {onDismiss && (
            <button type="button" onClick={onDismiss} className="h-9 rounded-[8px] bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[opacity] duration-150 hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand/50">
              Hide checklist
            </button>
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
      <header className="px-5 pb-4 pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id={`${uid}-h`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
            {title}
          </h2>
          <span className="text-[12.5px] tabular-nums text-mute" aria-live="polite">
            {count} of {steps.length} done
          </span>
        </div>
        <div className="mt-3 flex gap-1" role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={count} aria-valuetext={`${count} of ${steps.length} steps done, ${left} left`}>
          {steps.map((s) => (
            <span key={s.id} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-paper-2">
              <span className={cx("absolute inset-0 origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]", finished.includes(s.id) ? "scale-x-100" : "scale-x-[0.001]")} />
            </span>
          ))}
        </div>
      </header>

      <ol className="border-t border-line">
        {steps.map((s, i) => {
          const ok = finished.includes(s.id);
          const on = open === s.id;
          const t = `${uid}-${s.id}-t`;
          const p = `${uid}-${s.id}-p`;
          return (
            <li key={s.id} data-state={on ? "open" : "closed"} className="group/step border-b border-line last:border-b-0">
              <div className="flex items-center gap-3 px-5">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={ok}
                  aria-label={`${s.title}: ${ok ? "done" : "not done"}`}
                  onClick={() => toggleDone(s.id)}
                  className={cx(
                    "grid h-6 w-6 shrink-0 place-items-center rounded-full outline-none transition-[background-color,box-shadow,color] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50",
                    ok ? "bg-brand text-on-brand" : "text-mute shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)] hover:shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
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
                  className="flex w-full min-w-0 items-center justify-between gap-3 rounded-[8px] py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <span className={cx("truncate text-[14px]", ok ? "text-mute line-through decoration-1" : "font-medium text-ink")}>{s.title}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    {s.estimate && !ok && <span className="text-[12px] text-mute max-[380px]:hidden">{s.estimate}</span>}
                    <svg viewBox="0 0 16 16" className="h-4 w-4 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-data-[state=open]/step:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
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
                  <div className={cx("pb-4 pl-14 pr-5 transition-opacity duration-300", on ? "opacity-100" : "opacity-0")}>
                    <p className="text-[13.5px] leading-relaxed text-ink-2">{s.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {s.action && !ok && (
                        <button type="button" onClick={() => onAction?.(s.id)} className="h-9 rounded-[8px] bg-ink px-3 text-[13px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 hover:opacity-90 active:scale-[.98] focus-visible:ring-2 focus-visible:ring-brand/50">
                          {s.action}
                        </button>
                      )}
                      <button type="button" onClick={() => toggleDone(s.id)} className="h-9 rounded-[8px] px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
                        {ok ? "Mark as not done" : "Mark as done"}
                      </button>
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
