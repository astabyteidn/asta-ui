"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui198-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui198-spin { to { transform: rotate(360deg) } }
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
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("shrink-0", className)}>
    <path d={d} />
  </svg>
);

const ICON = "flex size-7 items-center justify-center rounded-[6px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-30";
const SPIN = <span aria-hidden className="size-3.5 rounded-full border-2 border-current border-r-transparent animate-[aui198-spin_.8s_linear_infinite]" />;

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

  const card = cx("aui198 w-full max-w-[580px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className);

  if (done)
    return (
      <div className={card}>
        <style href="asta-aui198" precedence="asta">{CSS}</style>
        <div role="status" className="flex items-start gap-3 p-5 animate-[aui198-in_.4s_cubic-bezier(.16,1,.3,1)_both]">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand">
            <Svg d={done === "approved" ? "m4 8.5 2.5 2.5L12 5.5" : "M2.5 8h9M8.5 4.5 12 8l-3.5 3.5"} className="size-4" />
          </span>
          <div>
            <p className="text-[14.5px] font-medium text-ink">{done === "approved" ? `Running ${on.length} of ${steps.length} steps` : "Sent back to the agent"}</p>
            <p className="mt-0.5 text-[13px] text-mute">{done === "approved" ? "You can stop the run at any time from the chat." : "It will reply with a new plan for you to review."}</p>
            <button type="button" onClick={() => setDone(null)} className="-ml-1.5 mt-2 rounded-[6px] px-1.5 py-1 text-[12.5px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              Back to the plan
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <section aria-labelledby={`${uid}-t`} className={card}>
      <style href="asta-aui198" precedence="asta">{CSS}</style>
      <header className="border-b border-line px-5 py-4">
        <p className="text-[12px] font-medium text-mute">Plan · waiting for your review</p>
        <h2 id={`${uid}-t`} className="mt-1 text-[16px] font-medium tracking-[-0.02em] text-ink">
          {title}
        </h2>
      </header>
      <ol className="px-2 py-2">
        {steps.map((s, i) => (
          <li key={s.id} className={cx("group/st flex items-start gap-2.5 rounded-[9px] px-2.5 py-2 transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_2.5%,transparent)]", s.off && "opacity-60")}>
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
                <p className={cx("text-[13.5px] leading-snug", s.off ? "text-mute line-through" : "text-ink")}>{s.text}</p>
              )}
              {s.risky && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-[5px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2">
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
      <form onSubmit={add} className="mx-4 mb-3 flex gap-2">
        <label htmlFor={`${uid}-add`} className="sr-only">
          New step
        </label>
        <input
          id={`${uid}-add`}
          value={adding}
          onChange={(e) => setAdding(e.target.value)}
          autoComplete="off"
          placeholder="Add a step, e.g. Write a rollback script"
          className="h-9 min-w-0 flex-1 rounded-[8px] bg-paper-2 px-3 text-[16px] text-ink outline-none placeholder:text-mute focus-visible:ring-2 focus-visible:ring-brand/50 sm:text-[13px]"
        />
        <button type="submit" disabled={!adding.trim()} className="h-9 shrink-0 rounded-[8px] px-3 text-[13px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2 disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50">
          Add step
        </button>
      </form>
      <div className="border-t border-line p-4">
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
          className="mt-1.5 block w-full resize-none rounded-[8px] bg-paper px-3 py-2 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:text-[13.5px]"
        />
        {fbErr && (
          <p id={`${uid}-fbe`} className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink">
            <Svg d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" />
            Tell the agent what to change.
          </p>
        )}
        {err && (
          <p role="alert" className="mt-3 rounded-[8px] bg-paper-2 px-3 py-2 text-[13px] text-ink">
            {err}
          </p>
        )}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <button type="button" onClick={requestChanges} disabled={!!busy} className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] px-4 text-[14px] font-medium text-ink-2 outline-none hover:bg-paper-2 disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50">
            {busy === "changes" && SPIN}
            Ask for changes
          </button>
          <button type="button" onClick={approve} disabled={!!busy || on.length === 0} className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 active:scale-[0.98] disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper">
            {busy === "approve" && SPIN}
            {on.length === 0 ? "Turn on a step to run" : `Approve and run ${on.length} ${on.length === 1 ? "step" : "steps"}`}
          </button>
        </div>
      </div>
    </section>
  );
}

export default PlanReview;
