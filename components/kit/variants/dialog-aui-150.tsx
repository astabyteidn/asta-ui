"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-sd-in { from { opacity: 0; transform: translateY(10px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes asta-sd-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes asta-sd-next { from { opacity: 0; transform: translateX(24px) } to { opacity: 1; transform: none } }
@keyframes asta-sd-back { from { opacity: 0; transform: translateX(-24px) } to { opacity: 1; transform: none } }
@keyframes asta-sd-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
.asta-sd[open] { animation: asta-sd-in .34s cubic-bezier(.16,1,.3,1) }
.asta-sd[open]::backdrop { animation: asta-sd-fade .2s ease-out }
@media (prefers-reduced-motion: reduce) { .asta-sd, .asta-sd *, .asta-sd::backdrop { animation: none !important } }
`;

export interface DialogStep {
  /** Short name, shown in the progress row, e.g. "Emails". */
  label: string;
  title: ReactNode;
  description?: ReactNode;
  content: ReactNode;
  /** Return false to stay on this step. The first field with `aria-invalid="true"` gets focus. */
  validate?: () => boolean;
}

export interface StepDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  steps: DialogStep[];
  /** Runs on the last step. Resolve to show the done screen, throw to show `Error.message`. */
  onFinish?: () => Promise<void> | void;
  /** Label of the last button, e.g. "Send invites". */
  finishLabel?: string;
  /** Done screen. Leave out to close straight after finishing. */
  done?: { title: ReactNode; description?: ReactNode; action?: string };
  className?: string;
}

/**
 * aui-150 · A short wizard inside one native `<dialog>`: a labelled progress row, steps that slide in from
 * the side you're heading, Back and Continue in the same spot, per-step checks that move focus to the first
 * problem, and an optional done screen.
 */
export function StepDialog({ open, onOpenChange, steps, onFinish, finishLabel = "Finish", done, className }: StepDialogProps) {
  const uid = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(false);
  const step = steps[Math.min(at, steps.length - 1)];
  const last = at === steps.length - 1;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
  }, [open]);

  // Each new step: focus its first field, or the heading, so screen readers hear the change.
  useEffect(() => {
    if (!open) return;
    const p = panel.current;
    const first = p?.querySelector<HTMLElement>("input, select, textarea, [role=radio][tabindex=\"0\"]");
    (first ?? p?.querySelector<HTMLElement>("h2"))?.focus({ preventScroll: true });
  }, [at, open, finished]);

  const reset = () => {
    setAt(0);
    setDir(1);
    setBusy(false);
    setError("");
    setFinished(false);
  };
  const close = () => {
    if (!busy) onOpenChange(false);
  };
  const check = () => {
    if (!step?.validate || step.validate()) return true;
    // Let the step render its errors, then focus the first one.
    setTimeout(() => panel.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 0);
    return false;
  };
  const next = async () => {
    if (!check()) return;
    if (!last) {
      setDir(1);
      setAt(at + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onFinish?.();
      setBusy(false);
      if (done) setFinished(true);
      else onOpenChange(false);
    } catch (e) {
      setBusy(false);
      setError(e instanceof Error && e.message ? e.message : "That didn't go through. Try again.");
    }
  };
  const back = () => {
    setDir(-1);
    setError("");
    setAt(at - 1);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${uid}-t`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={reset}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className={cx(
        "asta-sd fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[480px] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[14px] bg-paper p-0 text-ink",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_32px_64px_-20px_color-mix(in_srgb,var(--color-ink)_36%,transparent)]",
        "backdrop:bg-[color-mix(in_srgb,var(--color-ink)_32%,transparent)]",
        className,
      )}
    >
      <style href="asta-step-dialog" precedence="asta">
        {CSS}
      </style>
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-[8px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
          <path d="m7 7 10 10M17 7 7 17" />
        </svg>
      </button>

      {finished && done ? (
        <div ref={panel} className="flex flex-col items-center px-6 pb-6 pt-9 text-center">
          <span aria-hidden className="flex h-11 w-11 items-center justify-center rounded-full bg-brand text-on-brand shadow-[0_0_0_5px_color-mix(in_srgb,var(--color-brand)_14%,transparent)] animate-[asta-sd-pop_.4s_cubic-bezier(.16,1,.3,1)]">
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
          <h2 id={`${uid}-t`} tabIndex={-1} className="mt-5 text-balance text-[17px] font-medium tracking-[-0.02em] text-ink outline-none">
            {done.title}
          </h2>
          {done.description && <p className="mt-1.5 max-w-[340px] text-pretty text-[13.5px] leading-relaxed text-ink-2">{done.description}</p>}
          <Button onClick={close} className="mt-6">
            {done.action ?? "Done"}
          </Button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
          noValidate
        >
          {/* Progress: a labelled bar per step. Done steps fill brand, the current one ink. */}
          <div className="px-5 pt-5 sm:px-6">
            <p className="text-[12px] text-mute">
              Step {at + 1} of {steps.length}
              <span className="sr-only">: {step?.label}</span>
            </p>
            <ol className="mt-2 flex gap-1.5 pr-9" aria-hidden>
              {steps.map((s, i) => (
                <li key={s.label} className="min-w-0 flex-1">
                  <span className="block h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                    <span
                      className={cx("block h-full origin-left transition-transform duration-500", i < at ? "bg-brand" : "bg-ink")}
                      style={{ transform: `scaleX(${i <= at ? 1 : 0})`, transitionTimingFunction: "cubic-bezier(.16,1,.3,1)" }}
                    />
                  </span>
                  <span className={cx("mt-1.5 block truncate text-[11.5px]", i === at ? "font-medium text-ink" : "text-mute")}>{s.label}</span>
                </li>
              ))}
            </ol>
          </div>

          <div
            ref={panel}
            key={at}
            className={cx("px-5 pb-1 pt-4 sm:px-6", dir === 1 ? "animate-[asta-sd-next_.32s_cubic-bezier(.16,1,.3,1)]" : "animate-[asta-sd-back_.32s_cubic-bezier(.16,1,.3,1)]")}
          >
            <h2 id={`${uid}-t`} tabIndex={-1} className="text-balance text-[17px] font-medium tracking-[-0.02em] text-ink outline-none">
              {step?.title}
            </h2>
            {step?.description && <p className="mt-1 text-pretty text-[13.5px] leading-relaxed text-ink-2">{step.description}</p>}
            <div className="mt-4">{step?.content}</div>
          </div>

          {error && (
            <p role="alert" className="mx-5 mt-3 rounded-[10px] bg-paper-2 px-3.5 py-2.5 text-[13px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] sm:mx-6">
              <span className="font-medium">Not sent. </span>
              {error}
            </p>
          )}

          <div className="mt-5 flex items-center justify-between gap-2 border-t border-line px-5 py-4 sm:px-6">
            <Button variant="ghost" onClick={at === 0 ? close : back} disabled={busy}>
              {at === 0 ? "Cancel" : "Back"}
            </Button>
            <Button type="submit" loading={busy}>
              {last ? finishLabel : "Continue"}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}

export default StepDialog;
