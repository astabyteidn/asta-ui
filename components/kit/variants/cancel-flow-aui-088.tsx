"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui088-in { from { opacity: 0; transform: translateY(8px) } }
@keyframes aui088-err { from { opacity: 0; transform: translateY(-2px) } }
@keyframes aui088-tick { from { opacity: 0; transform: scale(.9) } }
@media (prefers-reduced-motion: reduce) { .aui088, .aui088 * { animation: none !important; transition: none !important } }`;

export interface CancelDeleteWorkspaceProps {
  /** The name people type to confirm. Keep it short and visible, e.g. the workspace slug. */
  workspace?: string;
  plan?: string;
  /** Days before data is gone for good. */
  graceDays?: number;
  /** Already formatted date the data is deleted. */
  deleteOn?: string;
  /** Points people tick to show they read them. */
  consequences?: string[];
  /** e.g. "ZIP, about 2.4 GB". Shown next to the export button. */
  exportSize?: string;
  /** Shows Export data. Resolve once the export has started. */
  onExport?: () => Promise<void> | void;
  /** Resolve once the cancel and deletion are scheduled, reject to show an error. */
  onConfirm?: () => Promise<void> | void;
  /** Shows Restore on the scheduled screen. */
  onRestore?: () => Promise<void> | void;
  /** Called by "Keep workspace". */
  onKeep?: () => void;
  defaultStep?: "confirm" | "scheduled";
  className?: string;
}

const POINTS = ["Billing stops and the Pro plan ends today. Unused days are refunded.", "All 38 projects, files and comments are deleted after the grace period.", "The 12 members lose access straight away."];

const BTN =
  "inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[14px] font-medium outline-none transition-[background-color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-55";

/**
 * Cancel a plan and delete the workspace behind it. People export first if they want, tick each consequence,
 * and type the workspace name. Mistakes show on submit, with focus on the first one. Deletion waits out a grace
 * period, and the done screen keeps a Restore button for all of it.
 */
export function CancelDeleteWorkspace({
  workspace = "astabyte-studio",
  plan = "Pro",
  graceDays = 14,
  deleteOn = "Dec 19, 2026",
  consequences = POINTS,
  exportSize = "ZIP, about 2.4 GB",
  onExport,
  onConfirm,
  onRestore,
  onKeep,
  defaultStep = "confirm",
  className,
}: CancelDeleteWorkspaceProps) {
  const uid = useId();
  const [step, setStep] = useState(defaultStep);
  const [ticked, setTicked] = useState<boolean[]>(() => consequences.map(() => false));
  const [typed, setTyped] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState<"confirm" | "restore" | null>(null);
  const [exp, setExp] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const allTicked = ticked.every(Boolean);
  const match = typed.trim() === workspace;
  const tickErr = tried && !allTicked ? "Tick each point to show you've read it." : "";
  const typeErr = tried && !match ? (typed ? `That doesn't match. Type ${workspace} exactly.` : `Type ${workspace} to confirm.`) : "";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    setError("");
    if (!allTicked) return document.getElementById(`${uid}-c${ticked.findIndex((t) => !t)}`)?.focus();
    if (!match) return document.getElementById(`${uid}-type`)?.focus();
    setBusy("confirm");
    try {
      await onConfirm?.();
      setStep("scheduled");
    } catch {
      setError("We couldn't schedule the deletion. Nothing was removed. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setBusy("restore");
    setError("");
    try {
      await onRestore?.();
      setStep("confirm");
      setTicked(consequences.map(() => false));
      setTyped("");
      setTried(false);
    } catch {
      setError("We couldn't restore it just now. Your data is still safe until the date above.");
    } finally {
      setBusy(null);
    }
  };

  const shell = cx(
    "aui088 w-full max-w-[560px] rounded-[14px] bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]",
    className,
  );

  const errorLine = error && (
    <p role="alert" className="flex animate-[aui088-err_.3s_cubic-bezier(.16,1,.3,1)_both] items-start gap-2 rounded-lg bg-paper-2 px-3 py-2.5 text-[13px] text-ink">
      <span aria-hidden className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">
        !
      </span>
      {error}
    </p>
  );

  if (step === "scheduled")
    return (
      <section aria-labelledby={`${uid}-h`} className={cx(shell, "animate-[aui088-in_.4s_cubic-bezier(.16,1,.3,1)_both] p-5 sm:p-7")}>
        <style href="asta-aui088" precedence="asta">{KEYFRAMES}</style>
        <p className="text-[12.5px] font-medium text-mute">{workspace}</p>
        <h2 ref={heading} id={`${uid}-h`} tabIndex={-1} className="mt-1 text-[19px] font-normal tracking-[-0.02em] outline-none">
          Deletion scheduled for {deleteOn}
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
          {plan} is cancelled and billing has stopped. For the next {graceDays} days nothing is removed, and you can bring the workspace back exactly as it was.
        </p>
        <div className="mt-5 rounded-[12px] bg-paper-2 p-4">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="font-medium">Grace period</span>
            <span className="tabular-nums text-ink-2">
              {graceDays} of {graceDays} days left
            </span>
          </div>
          <div aria-hidden className="mt-2.5 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${graceDays}, minmax(0, 1fr))` }}>
            {Array.from({ length: graceDays }, (_, i) => (
              <span key={i} className="h-2 animate-[aui088-tick_.35s_cubic-bezier(.16,1,.3,1)_both] rounded-[2px] bg-ink" style={{ animationDelay: `${i * 22}ms` }} />
            ))}
          </div>
          <p className="mt-2.5 text-[12px] text-mute">After {deleteOn} the data can&apos;t be recovered, by us or by you.</p>
        </div>
        <div className="mt-4">{errorLine}</div>
        {onRestore && (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <button type="button" onClick={restore} disabled={!!busy} aria-busy={busy === "restore"} className={cx(BTN, "bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]")}>
              {busy === "restore" ? "Restoring…" : "Restore workspace"}
            </button>
            <p className="text-[12.5px] text-mute">Restoring starts {plan} again from today.</p>
          </div>
        )}
      </section>
    );

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${uid}-h`} className={cx(shell, "animate-[aui088-in_.4s_cubic-bezier(.16,1,.3,1)_both]")}>
      <style href="asta-aui088" precedence="asta">{KEYFRAMES}</style>
      <div className="flex items-start gap-3.5 p-5 pb-4 sm:p-7 sm:pb-5">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-ink text-paper">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5M10 11v5M14 11v5" />
          </svg>
        </span>
        <div className="min-w-0">
          <h2 ref={heading} id={`${uid}-h`} tabIndex={-1} className="text-[19px] font-normal leading-snug tracking-[-0.02em] outline-none">
            Cancel {plan} and delete {workspace}
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">
            This ends the plan and deletes the workspace after {graceDays} days. Only want to stop paying? Cancel the plan from Billing and keep your data.
          </p>
        </div>
      </div>

      {onExport && (
        <div className="mx-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-paper-2 px-4 py-3 sm:mx-7">
          <div className="min-w-0">
            <p className="text-[13px] font-medium">Export your data first</p>
            <p className="text-[12px] text-mute">{exp === "done" ? "Export started. We'll email a download link." : exportSize}</p>
          </div>
          <button
            type="button"
            disabled={exp !== "idle"}
            aria-busy={exp === "busy"}
            onClick={async () => {
              setExp("busy");
              try {
                await onExport();
                setExp("done");
              } catch {
                setExp("idle");
              }
            }}
            className={cx(BTN, "h-9 bg-paper px-3 text-[13px] text-ink shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_rgb(0_0_0/0.05)] hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))]")}
          >
            {exp === "busy" ? "Starting…" : exp === "done" ? "Export started" : "Export data"}
          </button>
        </div>
      )}

      <fieldset className="mx-5 mt-5 sm:mx-7" aria-describedby={tickErr ? `${uid}-te` : undefined}>
        <legend className="text-[13px] font-medium">What happens</legend>
        <div className="mt-2 flex flex-col gap-1">
          {consequences.map((c, i) => (
            <label key={c} htmlFor={`${uid}-c${i}`} className="flex cursor-pointer items-start gap-3 rounded-[8px] px-2 py-2 -mx-2 transition-[background-color] duration-150 hover:bg-paper-2">
              <input
                id={`${uid}-c${i}`}
                type="checkbox"
                checked={ticked[i] ?? false}
                onChange={(e) => setTicked((t) => t.map((v, k) => (k === i ? e.target.checked : v)))}
                aria-invalid={(tried && !ticked[i]) || undefined}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cx(
                  "mt-px grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] transition-[background-color,box-shadow] duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-brand/50 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-paper",
                  ticked[i] ? "bg-ink text-paper" : tried ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]",
                )}
              >
                <svg viewBox="0 0 16 16" className={cx("h-3 w-3 transition-[opacity,transform] duration-150", ticked[i] ? "opacity-100" : "scale-90 opacity-0")} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m3.5 8.5 3 3 6-7" />
                </svg>
              </span>
              <span className="text-[13.5px] leading-snug text-ink-2">{c}</span>
            </label>
          ))}
        </div>
        {tickErr && (
          <p id={`${uid}-te`} className="mt-1 flex animate-[aui088-err_.3s_cubic-bezier(.16,1,.3,1)_both] items-center gap-1.5 text-[12.5px] font-medium">
            <span aria-hidden>!</span> {tickErr}
          </p>
        )}
      </fieldset>

      <div className="mx-5 mt-5 sm:mx-7">
        <label htmlFor={`${uid}-type`} className="text-[13px] font-medium">
          Type <span className="rounded-[5px] bg-paper-2 px-1.5 py-0.5 font-mono text-[12.5px]">{workspace}</span> to confirm
        </label>
        <input
          id={`${uid}-type`}
          name="confirm-workspace"
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          aria-invalid={!!typeErr || undefined}
          aria-describedby={typeErr ? `${uid}-ye` : undefined}
          className={cx(
            "mt-2 h-11 w-full rounded-[8px] bg-paper px-3 font-mono text-[16px] text-ink outline-none transition-[box-shadow] duration-150 sm:h-10 sm:text-[14px]",
            typeErr ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]",
            "focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_22%,transparent)]",
          )}
        />
        <p id={typeErr ? `${uid}-ye` : undefined} className={cx("mt-1.5 min-h-[18px] text-[12.5px]", typeErr ? "font-medium text-ink" : "text-mute")}>
          {typeErr ? (
            <>
              <span aria-hidden>! </span>
              {typeErr}
            </>
          ) : match ? (
            "Name matches."
          ) : (
            "Paste works too."
          )}
        </p>
      </div>

      <div className="mx-5 mt-2 sm:mx-7">{errorLine}</div>

      <div className="mt-4 flex flex-col-reverse gap-2 border-t border-line p-5 sm:flex-row sm:justify-end sm:px-7">
        {onKeep && (
          <button type="button" onClick={onKeep} disabled={!!busy} className={cx(BTN, "bg-paper-2 text-ink hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))]")}>
            Keep workspace
          </button>
        )}
        <button type="submit" disabled={!!busy} aria-busy={busy === "confirm"} className={cx(BTN, "bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]")}>
          {busy === "confirm" ? "Scheduling…" : "Cancel and delete"}
        </button>
      </div>
    </form>
  );
}

export default CancelDeleteWorkspace;
