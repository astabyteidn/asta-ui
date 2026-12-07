"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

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

const CARD = "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const WELL = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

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
    "aui088 w-full max-w-[540px] rounded-[14px] bg-paper text-ink",
    CARD,
    className,
  );

  const errorLine = error && (
    <p role="alert" className="flex animate-[aui088-err_.3s_cubic-bezier(.16,1,.3,1)_both] items-start gap-2.5 rounded-[10px] bg-paper-2 px-3.5 py-3 text-[13px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
      <span aria-hidden className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-paper">
        !
      </span>
      {error}
    </p>
  );

  if (step === "scheduled")
    return (
      <section aria-labelledby={`${uid}-h`} className={cx(shell, "animate-[aui088-in_.4s_cubic-bezier(.16,1,.3,1)_both] p-5 sm:p-6")}>
        <style href="asta-aui088" precedence="asta">{KEYFRAMES}</style>
        <p className="flex items-center gap-2 text-[12px] font-medium text-mute">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ink shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]" />
          <span className="font-mono">{workspace}</span> · Pending deletion
        </p>
        <h2 ref={heading} id={`${uid}-h`} tabIndex={-1} className="mt-2.5 text-balance text-[20px] font-medium leading-[1.25] tracking-[-0.025em] outline-none sm:text-[22px]">
          Deletion scheduled for {deleteOn}
        </h2>
        <p className="mt-2 text-pretty text-[13.5px] leading-relaxed text-ink-2">
          {plan} is cancelled and billing has stopped. For the next {graceDays} days nothing is removed, and you can bring the workspace back exactly as it was.
        </p>
        <div className={cx("mt-5 rounded-[10px] bg-paper-2 p-4", WELL)}>
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[12px] text-mute">Grace period</p>
              <p className="mt-1.5 text-[28px] font-medium leading-none tracking-[-0.035em] tabular-nums">
                {graceDays}
                <span className="ml-1 text-[13px] font-normal tracking-normal text-mute">of {graceDays} days left</span>
              </p>
            </div>
            <span className="whitespace-nowrap text-[12px] text-mute tabular-nums">Ends {deleteOn}</span>
          </div>
          <div aria-hidden className="mt-4 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${graceDays}, minmax(0, 1fr))` }}>
            {Array.from({ length: graceDays }, (_, i) => (
              <span key={i} className="h-2.5 animate-[aui088-tick_.35s_cubic-bezier(.16,1,.3,1)_both] rounded-full bg-ink" style={{ animationDelay: `${i * 22}ms` }} />
            ))}
          </div>
          <p className="mt-3 text-pretty text-[12px] text-mute">After {deleteOn} the data can&apos;t be recovered, by us or by you.</p>
        </div>
        <div className="mt-4">{errorLine}</div>
        {onRestore && (
          <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-line pt-5">
            <Button variant="solid" onClick={restore} disabled={!!busy} loading={busy === "restore"}>
              Restore workspace
            </Button>
            <p className="text-[12px] text-mute">Restoring starts {plan} again from today.</p>
          </div>
        )}
      </section>
    );

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${uid}-h`} className={cx(shell, "animate-[aui088-in_.4s_cubic-bezier(.16,1,.3,1)_both]")}>
      <style href="asta-aui088" precedence="asta">{KEYFRAMES}</style>
      <div className="flex items-start gap-3.5 p-5 pb-5 sm:p-6">
        <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-paper-2 text-ink", WELL)}>
          <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5M10 11v5M14 11v5" />
          </svg>
        </span>
        <div className="min-w-0">
          <h2 ref={heading} id={`${uid}-h`} tabIndex={-1} className="text-balance text-[17px] font-medium leading-snug tracking-[-0.02em] outline-none">
            Cancel {plan} and delete <span className="break-all">{workspace}</span>
          </h2>
          <p className="mt-1.5 text-pretty text-[13.5px] leading-relaxed text-ink-2">
            This ends the plan and deletes the workspace after {graceDays} days. Only want to stop paying? Cancel the plan from Billing and keep your data.
          </p>
        </div>
      </div>

      {onExport && (
        <div className={cx("mx-5 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-paper-2 py-3 pl-4 pr-3 sm:mx-6", WELL)}>
          <div className="min-w-0">
            <p className="text-[13.5px] font-medium tracking-[-0.01em]">Export your data first</p>
            <p className="mt-0.5 text-[12px] text-mute">{exp === "done" ? "Export started. We'll email a download link." : exportSize}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={exp !== "idle"}
            loading={exp === "busy"}
            onClick={async () => {
              setExp("busy");
              try {
                await onExport();
                setExp("done");
              } catch {
                setExp("idle");
              }
            }}
          >
            {exp === "done" ? "Export started" : "Export data"}
          </Button>
        </div>
      )}

      <fieldset className="mx-5 mt-6 sm:mx-6" aria-describedby={tickErr ? `${uid}-te` : undefined}>
        <legend className="text-[12px] text-mute">What happens</legend>
        <div className="mt-2 flex flex-col gap-1">
          {consequences.map((c, i) => (
            <label key={c} htmlFor={`${uid}-c${i}`} className="-mx-2 flex cursor-pointer items-start gap-3 rounded-[8px] px-2 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2/70">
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
                  ticked[i]
                    ? "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]"
                    : tried
                      ? "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
                      : "bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent),0_1px_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                )}
              >
                <svg viewBox="0 0 24 24" className={cx("h-3 w-3 transition-[opacity,transform] duration-150", ticked[i] ? "opacity-100" : "scale-90 opacity-0")} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m4 12 5.5 5.5L20 7" />
                </svg>
              </span>
              <span className="text-pretty text-[13.5px] leading-snug text-ink-2">{c}</span>
            </label>
          ))}
        </div>
        {tickErr && (
          <p id={`${uid}-te`} className="mt-1 flex animate-[aui088-err_.3s_cubic-bezier(.16,1,.3,1)_both] items-center gap-1.5 text-[12.5px] font-medium">
            <span aria-hidden>!</span> {tickErr}
          </p>
        )}
      </fieldset>

      <div className="mx-5 mt-5 sm:mx-6">
        <label htmlFor={`${uid}-type`} className="text-[13px] font-medium">
          Type <span className={cx("rounded-[6px] bg-paper-2 px-1.5 py-0.5 font-mono text-[12px]", WELL)}>{workspace}</span> to confirm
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
            typeErr ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]",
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

      <div className="mx-5 mt-2 sm:mx-6">{errorLine}</div>

      <div className="mt-4 flex flex-col-reverse gap-2 rounded-b-[14px] border-t border-line bg-paper-2/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        {onKeep && (
          <Button variant="outline" onClick={onKeep} disabled={!!busy}>
            Keep workspace
          </Button>
        )}
        <Button type="submit" variant="solid" disabled={!!busy} loading={busy === "confirm"}>
          Cancel and delete
        </Button>
      </div>
    </form>
  );
}

export default CancelDeleteWorkspace;
