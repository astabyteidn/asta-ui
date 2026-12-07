"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui160-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui160-panel { animation: none !important } }
`;

export type MilestoneState = "done" | "current" | "upcoming";

export interface Milestone {
  id: string;
  title: string;
  /** Short date on the track, e.g. "Oct 14". */
  date: string;
  state: MilestoneState;
  description?: string;
  /** Tasks for the detail panel. */
  tasks?: { label: string; done: boolean }[];
}

export interface MilestoneTimelineProps {
  milestones?: Milestone[];
  /** Selected milestone id (controlled). Defaults to the current one. */
  selected?: string;
  onSelect?: (id: string) => void;
  title?: string;
  className?: string;
}

const MILESTONES: Milestone[] = [
  { id: "m1", title: "Research", date: "Sep 2", state: "done", description: "Twelve customer calls and a survey of 340 workspaces.", tasks: [{ label: "Customer calls", done: true }, { label: "Survey report", done: true }] },
  { id: "m2", title: "Design", date: "Oct 14", state: "done", description: "Flows for invoices, credit notes and reminders.", tasks: [{ label: "Wireframes", done: true }, { label: "Prototype review", done: true }, { label: "Handoff", done: true }] },
  { id: "m3", title: "Private beta", date: "Nov 25", state: "current", description: "Forty workspaces on the new billing editor. Feedback goes to #billing-beta.", tasks: [{ label: "Invite first 40 workspaces", done: true }, { label: "Weekly feedback review", done: true }, { label: "Fix top 10 issues", done: false }, { label: "Migration dry run", done: false }] },
  { id: "m4", title: "Public beta", date: "Jan 13", state: "upcoming", description: "Open to every workspace behind a toggle in Labs.", tasks: [{ label: "Docs and changelog", done: false }, { label: "Support playbook", done: false }] },
  { id: "m5", title: "General release", date: "Feb 24", state: "upcoming", description: "The old editor goes read-only, then away a month later." },
];

const WORD: Record<MilestoneState, string> = { done: "Done", current: "In progress", upcoming: "Upcoming" };

/**
 * aui-160 · A horizontal roadmap. Milestones sit on one track that fills up to the current one; pick a milestone
 * to read its plan and task progress below. Arrow keys move along the track, and on phones it scrolls sideways.
 */
export function MilestoneTimeline({ milestones = MILESTONES, selected, onSelect, title = "Billing editor roadmap", className }: MilestoneTimelineProps) {
  const id = useId();
  const cur = Math.max(0, milestones.findIndex((m) => m.state === "current"));
  const [inner, setInner] = useState(milestones[cur]?.id);
  const sel = selected ?? inner;
  const si = Math.max(0, milestones.findIndex((m) => m.id === sel));
  const m = milestones[si];
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const n = milestones.length;
  // The fill reaches the current milestone, or the end once everything is done.
  const doneAll = milestones.every((x) => x.state === "done");
  const reach = doneAll ? n - 1 : milestones.findIndex((x) => x.state !== "done");

  const pick = (i: number) => {
    const next = milestones[i];
    if (!next) return;
    if (selected === undefined) setInner(next.id);
    onSelect?.(next.id);
  };
  const onKey = (e: KeyboardEvent) => {
    const k = { ArrowRight: si + 1, ArrowLeft: si - 1, Home: 0, End: n - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const i = Math.min(n - 1, Math.max(0, k));
    pick(i);
    btns.current[i]?.focus();
  };

  const tasks = m?.tasks ?? [];
  const finished = tasks.filter((t) => t.done).length;

  if (!m) return <p className={cx("text-[13px] text-mute", className)}>No milestones planned yet.</p>;

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={cx(
        "w-full max-w-[680px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] text-ink",
        className,
      )}
    >
      <style href="asta-timeline-aui-160" precedence="asta">
        {CSS}
      </style>
      <header className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6">
        <h3 id={`${id}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
          {title}
        </h3>
        <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {milestones.filter((x) => x.state === "done").length} of {n} done
        </span>
      </header>

      <div className="overflow-x-auto overscroll-x-contain px-5 pb-2 pt-7 [scrollbar-width:thin] sm:px-6">
        <div role="toolbar" aria-label="Milestones" onKeyDown={onKey} className="relative grid min-w-[520px]" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {/* Track between the first and last dot, and its fill. */}
          <span aria-hidden className="absolute top-[9px] h-0.5 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]" style={{ left: `${50 / n}%`, right: `${50 / n}%` }} />
          <span
            aria-hidden
            className="absolute top-[9px] h-0.5 origin-left rounded-full bg-brand transition-transform duration-700 motion-reduce:transition-none"
            style={{ left: `${50 / n}%`, right: `${50 / n}%`, transform: `scaleX(${n > 1 ? reach / (n - 1) : 1})`, transitionTimingFunction: EASE }}
          />
          {milestones.map((x, i) => {
            const on = i === si;
            return (
              <button
                key={x.id}
                ref={(el) => {
                  btns.current[i] = el;
                }}
                type="button"
                tabIndex={on ? 0 : -1}
                aria-pressed={on}
                aria-controls={`${id}-p`}
                aria-label={`${x.title}, ${x.date}, ${WORD[x.state]}`}
                onClick={() => pick(i)}
                className="group relative flex flex-col items-center gap-2 rounded-[10px] px-1 pb-2.5 pt-0.5 outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <span
                  aria-hidden
                  className={cx(
                    "relative grid size-5 place-items-center rounded-full transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none",
                    x.state === "done" && "bg-brand text-on-brand",
                    x.state === "current" && "bg-paper shadow-[inset_0_0_0_2px_var(--color-brand),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]",
                    x.state === "upcoming" && "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]",
                    on && "scale-110 shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
                  )}
                  style={{ transitionTimingFunction: EASE }}
                >
                  {x.state === "done" && (
                    <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m4 12 5.5 5.5L20 7" />
                    </svg>
                  )}
                  {x.state === "current" && <span className="size-2 rounded-full bg-brand" />}
                </span>
                <span className={cx("text-[13px] leading-tight tracking-[-0.005em]", on ? "font-medium text-ink" : "text-ink-2")}>{x.title}</span>
                <span className="text-[11.5px] tabular-nums text-mute">{x.date}</span>
                
              </button>
            );
          })}
        </div>
      </div>

      <div id={`${id}-p`} aria-live="polite" className="px-3 pb-3 sm:px-4 sm:pb-4">
        <div key={m.id} className="aui160-panel grid grid-cols-[minmax(0,1fr)] gap-5 rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:grid-cols-[minmax(0,1fr)_210px] sm:p-5" style={{ animation: `aui160-in .35s ${EASE} both` }}>
          <div>
            <p className="flex items-center gap-2 text-[12px]">
              <span
                className={cx(
                  "inline-flex items-center gap-1.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium",
                  m.state === "upcoming" ? "bg-paper text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand",
                )}
              >
                {m.state === "current" && <span aria-hidden className="size-1.5 rounded-full bg-brand" />}
                {WORD[m.state]}
              </span>
              <span className="tabular-nums text-mute">{m.state === "done" ? `Finished ${m.date}` : `Target ${m.date}`}</span>
            </p>
            <p className="mt-2.5 text-[15px] font-medium tracking-[-0.015em]">{m.title}</p>
            {m.description && <p className="mt-1 text-pretty text-[13.5px] leading-relaxed text-ink-2">{m.description}</p>}
          </div>
          <div>
            {tasks.length ? (
              <>
                <p className="flex items-baseline justify-between text-[12px] text-mute">
                  <span>Tasks</span>
                  <span className="tabular-nums">
                    {finished}/{tasks.length}
                  </span>
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
                  <div className="h-full origin-left rounded-full bg-brand transition-transform duration-500" style={{ transform: `scaleX(${finished / tasks.length})`, transitionTimingFunction: EASE }} />
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {tasks.map((t) => (
                    <li key={t.label} className={cx("flex items-start gap-2 text-[13px]", t.done ? "text-mute" : "text-ink")}>
                      <span aria-hidden className={cx("mt-[3px] grid size-3.5 shrink-0 place-items-center rounded-full", t.done ? "bg-brand text-on-brand" : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]")}>
                        {t.done && (
                          <svg viewBox="0 0 24 24" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m4 12 5.5 5.5L20 7" />
                          </svg>
                        )}
                      </span>
                      <span className={t.done ? "line-through decoration-mute/70" : undefined}>
                        {t.label}
                        <span className="sr-only">{t.done ? ", done" : ", to do"}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-[12.5px] text-mute">No tasks yet for this milestone.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default MilestoneTimeline;
