"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui198-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui198 * { animation-duration: 1ms !important } }
`;

export interface ReviewStep {
  id: string;
  text: string;
  /** Changes something outside the sandbox. Shown with a tag and an icon. */
  risky?: string;
  /** Left out of the run. */
  off?: boolean;
}

export interface PlanReviewProps {
  /** What the agent wants to do, e.g. "Rename the plans table". */
  title?: string;
  defaultSteps?: ReviewStep[];
  /** Run the plan. Resolve when the agent has started. Reject to show an error. */
  onApprove?: (steps: ReviewStep[]) => Promise<void> | void;
  /** Send the feedback back to the agent. */
  onRequestChanges?: (feedback: string, steps: ReviewStep[]) => Promise<void> | void;
  className?: string;
}

const SAMPLE: ReviewStep[] = [
  { id: "1", text: "Read the current plans table and every query that uses it" },
  { id: "2", text: "Add a nullable column billing_model to plans" },
  { id: "3", text: "Backfill billing_model = 'seat' for existing rows", risky: "Writes to production" },
  { id: "4", text: "Update the pricing API to return billing_model" },
  { id: "5", text: "Email the 3 enterprise customers about the change", risky: "Sends email" },
];

const Svg = ({ d, className = "size-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("shrink-0", className)}>
    <path d={d} />
  </svg>
);

const ICON = "flex size-7 items-center justify-center rounded-[6px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-30";

/**
 * aui-198 · Review an agent’s plan before it runs. Switch steps off, reword them, move them up or down, add your
 * own, and see which ones touch production or send messages. Approve runs only the steps that are on. Asking for
 * changes needs a note, and a failed submit moves focus to it.
 */
export function PlanReview({ title = "Add usage-based billing to plans", defaultSteps = SAMPLE, onApprove, onRequestChanges, className }: PlanReviewProps) {
  const uid = useId();
  const [steps, setSteps] = useState(defaultSteps);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState("");
  const [feedback, setFeedback] = useState("");
  const [fbErr, setFbErr] = useState(false);
  const [busy, setBusy] = useState<"approve" | "changes" | null>(null);
  const [done, setDone] = useState<"approved" | "sent" | null>(null);
  const [err, setErr] = useState("");
  const fbRef = useRef<HTMLTextAreaElement>(null);
  const editRef = useRef<HTMLInputElement>(null);
  const moved = useRef<{ id: string; dir: "up" | "down" } | null>(null);
  const btns = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (editing) editRef.current?.select();
  }, [editing]);
  // After a move, keep focus on the same arrow so you can press it again.
  useEffect(() => {
    const m = moved.current;
    if (!m) return;
    moved.current = null;
    btns.current.get(`${m.id}-${m.dir}`)?.focus();
  }, [steps]);

  const on = steps.filter((s) => !s.off);
  const update = (id: string, patch: Partial<ReviewStep>) => setSteps((x) => x.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  const move = (i: number, d: -1 | 1) => {
    moved.current = { id: steps[i].id, dir: d < 0 ? "up" : "down" };
    setSteps((x) => {
      const n = [...x];
      [n[i], n[i + d]] = [n[i + d], n[i]];
      return n;
    });
  };
  const saveEdit = () => {
    if (editing && draft.trim()) update(editing, { text: draft.trim() });
    setEditing(null);
  };
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!adding.trim()) return;
    setSteps((x) => [...x, { id: `u${Date.now()}`, text: adding.trim() }]);
    setAdding("");
  };

  const approve = async () => {
    setErr("");
    setBusy("approve");
    try {
      await onApprove?.(on);
      setDone("approved");
    } catch {
      setErr("The agent couldn’t start. Your edits are kept, try again.");
    } finally {
      setBusy(null);
    }
  };
  const requestChanges = async () => {
    setErr("");
    if (!feedback.trim()) {
      setFbErr(true);
      return fbRef.current?.focus();
    }
    setBusy("changes");
    try {
      await onRequestChanges?.(feedback.trim(), steps);
      setDone("sent");
    } catch {
      setErr("Couldn’t send your note. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const card = cx("aui198 w-full max-w-[580px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className);

  if (done)
    return (
      <div className={card}>
        <style href="asta-aui198" precedence="asta">{CSS}</style>
        <div role="status" className="flex items-start gap-3.5 p-5 sm:p-6 animate-[aui198-in_.4s_cubic-bezier(.16,1,.3,1)_both]">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
            <Svg d={done === "approved" ? "m4 8.5 2.5 2.5L12 5.5" : "M2.5 8h9M8.5 4.5 12 8l-3.5 3.5"} className="size-4" />
          </span>
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">{done === "approved" ? `Running ${on.length} of ${steps.length} steps` : "Sent back to the agent"}</p>
            <p className="mt-1 text-pretty text-[13px] text-mute">{done === "approved" ? "You can stop the run at any time from the chat." : "It will reply with a new plan for you to review."}</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={() => setDone(null)}>
              Back to the plan
            </Button>
          </div>
        </div>
      </div>
    );

  return (
    <section aria-labelledby={`${uid}-t`} className={card}>
      <style href="asta-aui198" precedence="asta">{CSS}</style>
      <header className="flex items-start justify-between gap-4 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <p className="mt-1 text-[13px] text-mute">
            <span className="tabular-nums">{on.length}</span> of <span className="tabular-nums">{steps.length}</span> steps will run
          </p>
        </div>
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-2 py-1 text-[11.5px] font-medium text-brand">
          <span aria-hidden className="size-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
          Needs review
        </span>
      </header>
      <ol className="px-2.5 pb-2 sm:px-3.5">
        {steps.map((s, i) => (
          <li key={s.id} className={cx("group/st flex min-h-[48px] items-start gap-3 rounded-[10px] px-2.5 py-3 transition-[background-color] duration-150 hover:bg-paper-2/70", s.off && "opacity-60")}>
            <label className="mt-[3px] flex shrink-0 cursor-pointer items-center">
              <input type="checkbox" checked={!s.off} onChange={(e) => update(s.id, { off: !e.target.checked })} className="peer sr-only" />
              <span className="sr-only">Include step {i + 1}</span>
              <span aria-hidden className={cx("flex size-4 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50", s.off ? "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]" : "bg-ink text-paper")}>
                {!s.off && <Svg d="m4 8.5 2.5 2.5L12 5.5" className="size-3" />}
              </span>
            </label>
            <span className="mt-px w-4 shrink-0 text-right text-[12px] tabular-nums text-mute">{i + 1}</span>
            <div className="min-w-0 flex-1">
              {editing === s.id ? (
                <input
                  ref={editRef}
                  aria-label={`Edit step ${i + 1}`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={saveEdit}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit();
                    if (e.key === "Escape") setEditing(null);
                  }}
                  className="-my-1 h-8 w-full rounded-[7px] bg-paper px-2 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1.5px_var(--color-brand)] sm:text-[13.5px]"
                />
              ) : (
                <p className={cx("text-pretty text-[13.5px] leading-snug", s.off ? "text-mute line-through" : "text-ink")}>{s.text}</p>
              )}
              {s.risky && (
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                  <Svg d="M8 2 14.5 13.5h-13zM8 6.5v3M8 11.5h.01" className="size-3" />
                  {s.risky}
                </span>
              )}
            </div>
            <div className="flex shrink-0 gap-0.5 opacity-100 transition-opacity duration-150 sm:opacity-0 sm:group-hover/st:opacity-100 sm:group-focus-within/st:opacity-100">
              <button type="button" aria-label={`Reword step ${i + 1}`} onClick={() => (setDraft(s.text), setEditing(s.id))} className={ICON}>
                <Svg d="M10.5 3 13 5.5 6 12.5H3.5V10z" />
              </button>
              <button type="button" aria-label={`Move step ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} ref={(el) => void (el ? btns.current.set(`${s.id}-up`, el) : btns.current.delete(`${s.id}-up`))} className={ICON}>
                <Svg d="M4 10l4-4 4 4" />
              </button>
              <button type="button" aria-label={`Move step ${i + 1} down`} disabled={i === steps.length - 1} onClick={() => move(i, 1)} ref={(el) => void (el ? btns.current.set(`${s.id}-down`, el) : btns.current.delete(`${s.id}-down`))} className={ICON}>
                <Svg d="M4 6l4 4 4-4" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <form onSubmit={add} className="mx-5 mb-5 flex gap-2 sm:mx-6">
        <label htmlFor={`${uid}-add`} className="sr-only">
          New step
        </label>
        <input
          id={`${uid}-add`}
          value={adding}
          onChange={(e) => setAdding(e.target.value)}
          autoComplete="off"
          placeholder="Add a step, e.g. Write a rollback script"
          className="h-9 min-w-0 flex-1 rounded-[8px] bg-paper-2 px-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow] duration-150 placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)] sm:text-[13.5px]"
        />
        <Button type="submit" variant="outline" size="md" className="!h-9" disabled={!adding.trim()}>
          Add step
        </Button>
      </form>
      <div className="border-t border-line bg-paper-2/50 px-5 py-5 sm:px-6">
        <label htmlFor={`${uid}-fb`} className="text-[13px] font-medium text-ink">
          Note for the agent <span className="font-normal text-mute">(needed to ask for changes)</span>
        </label>
        <textarea
          ref={fbRef}
          id={`${uid}-fb`}
          name="feedback"
          rows={2}
          value={feedback}
          onChange={(e) => {
            setFeedback(e.target.value);
            if (fbErr && e.target.value.trim()) setFbErr(false);
          }}
          aria-invalid={fbErr}
          aria-describedby={fbErr ? `${uid}-fbe` : undefined}
          placeholder="Do the backfill in batches of 1,000 rows"
          className="mt-2 block w-full resize-none rounded-[8px] bg-paper px-3 py-2 leading-relaxed text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:text-[13.5px]"
        />
        {fbErr && (
          <p id={`${uid}-fbe`} className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink">
            <Svg d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" />
            Tell the agent what to change.
          </p>
        )}
        {err && (
          <p role="alert" className="mt-3 rounded-[10px] bg-paper px-3 py-2.5 text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {err}
          </p>
        )}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button variant="ghost" onClick={requestChanges} disabled={!!busy && busy !== "changes"} loading={busy === "changes"}>
            Ask for changes
          </Button>
          <Button variant="solid" onClick={approve} disabled={(!!busy && busy !== "approve") || on.length === 0} loading={busy === "approve"}>
            {on.length === 0 ? "Turn on a step to run" : `Approve and run ${on.length} ${on.length === 1 ? "step" : "steps"}`}
          </Button>
        </div>
      </div>
    </section>
  );
}

export default PlanReview;
