"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-tc-in { from { opacity: 0; transform: translateY(10px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes asta-tc-out { from { opacity: 1; transform: none } to { opacity: 0; transform: translateY(6px) scale(.98) } }
@keyframes asta-tc-fade { from { opacity: 0 } to { opacity: 1 } }
.asta-tc[open] { animation: asta-tc-in .32s cubic-bezier(.16,1,.3,1) }
.asta-tc[open]::backdrop { animation: asta-tc-fade .2s ease-out }
.asta-tc[data-closing] { animation: asta-tc-out .16s cubic-bezier(.16,1,.3,1) forwards }
.asta-tc[data-closing]::backdrop { opacity: 0; transition: opacity .16s }
@media (prefers-reduced-motion: reduce) { .asta-tc, .asta-tc::backdrop { animation: none !important } }
`;

export interface TypeConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The exact text people must type, usually the resource's name. */
  confirmText?: string;
  title?: ReactNode;
  /** What will be lost. One line each. */
  consequences?: string[];
  /** Button label. Verb + object. */
  confirmLabel?: string;
  /** Runs on confirm. Resolve to close, throw to keep the dialog open with an error. */
  onConfirm?: () => Promise<void> | void;
  /** Compare without case. Off by default, because names are case sensitive. */
  ignoreCase?: boolean;
  className?: string;
}

/**
 * aui-149 · The "type the name to delete" dialog for things that can't come back. Built on the native
 * `<dialog>`, so focus stays inside and the page behind goes inert. The button wakes up only when the text
 * matches, shows progress, and keeps the dialog open with a reason if the delete fails.
 */
export function TypeConfirmDialog({
  open,
  onOpenChange,
  confirmText = "astabyte-staging",
  title = "Delete this project?",
  consequences = ["Every deployment and preview URL stops working.", "Environment variables and logs are erased.", "The domain is released after 24 hours."],
  confirmLabel = "Delete project",
  onConfirm,
  ignoreCase = false,
  className,
}: TypeConfirmDialogProps) {
  const uid = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const norm = (s: string) => (ignoreCase ? s.trim().toLowerCase() : s.trim());
  const match = norm(value) === norm(confirmText);

  // Mirror `open` onto the native dialog. Closing plays a short exit, then closes for real.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      d.removeAttribute("data-closing");
      d.showModal();
      field.current?.focus();
    } else if (!open && d.open) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      d.setAttribute("data-closing", "");
      closeTimer.current = setTimeout(
        () => {
          d.removeAttribute("data-closing");
          d.close();
        },
        still ? 0 : 160,
      );
    }
  }, [open]);
  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const reset = () => {
    setValue("");
    setError("");
    setTouched(false);
    setBusy(false);
  };
  const close = () => {
    if (busy) return;
    onOpenChange(false);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!match) {
      field.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onConfirm?.();
      setBusy(false);
      onOpenChange(false);
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error && err.message ? err.message : "Something went wrong on our side. Try again in a minute.");
    }
  };

  const showMismatch = touched && value.length > 0 && !match;

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${uid}-t`}
      aria-describedby={`${uid}-d`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={reset}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className={cx(
        "asta-tc fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[440px] overflow-y-auto overscroll-contain rounded-[14px] bg-paper p-0 text-ink",
        "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_24px_60px_-20px_rgb(0_0_0/0.45)] backdrop:bg-[color-mix(in_srgb,var(--color-ink)_38%,transparent)]",
        className,
      )}
    >
      <style href="asta-type-confirm" precedence="asta">
        {CSS}
      </style>
      <form onSubmit={submit} className="p-5 sm:p-6" noValidate>
        <div className="flex items-start gap-3">
          <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-paper-2 text-ink">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 4.5h11M6 4.5V3c0-.3.2-.5.5-.5h3c.3 0 .5.2.5.5v1.5M4 4.5l.6 8.6c0 .5.5.9 1 .9h4.8c.5 0 1-.4 1-.9l.6-8.6" />
            </svg>
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 id={`${uid}-t`} className="text-[17px] font-medium tracking-[-0.02em] text-ink">
              {title}
            </h2>
            <p id={`${uid}-d`} className="mt-1 text-[13.5px] leading-relaxed text-ink-2">
              This can&apos;t be undone. <span className="font-medium text-ink">{confirmText}</span> goes away for everyone on the team.
            </p>
          </div>
        </div>

        {consequences.length > 0 && (
          <ul className="mt-4 space-y-1.5 rounded-[10px] bg-paper-2 px-3.5 py-3">
            {consequences.map((c) => (
              <li key={c} className="flex gap-2 text-[13px] leading-snug text-ink-2">
                <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink" />
                {c}
              </li>
            ))}
          </ul>
        )}

        <label htmlFor={`${uid}-f`} className="mt-5 block text-[13px] text-ink-2">
          Type <span className="select-all rounded-[4px] bg-paper-2 px-1 py-0.5 font-mono text-[12.5px] text-ink">{confirmText}</span> to confirm
        </label>
        <input
          ref={field}
          id={`${uid}-f`}
          name="confirm"
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          disabled={busy}
          aria-invalid={showMismatch || undefined}
          aria-describedby={showMismatch ? `${uid}-m` : undefined}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setTouched(true)}
          className={cx(
            "mt-1.5 h-10 w-full rounded-[8px] bg-paper px-3 font-mono text-[16px] text-ink outline-none transition-[box-shadow] duration-150 sm:text-[14px] disabled:opacity-60",
            showMismatch ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)]",
          )}
        />
        <p id={`${uid}-m`} className="mt-1.5 min-h-[18px] text-[12.5px] text-ink" aria-live="polite">
          {showMismatch && "That doesn't match yet. Check the spelling and capitals."}
          {match && !error && <span className="text-mute">Matches. You can delete now.</span>}
        </p>

        {error && (
          <p role="alert" className="mt-1 rounded-[8px] bg-paper-2 px-3 py-2 text-[13px] text-ink">
            <span className="font-medium">Not deleted. </span>
            {error}
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={close}
            disabled={busy}
            className="h-10 rounded-[8px] px-4 text-[14px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45"
          >
            Keep project
          </button>
          <button
            type="submit"
            aria-disabled={!match || busy || undefined}
            className={cx(
              "relative inline-flex h-10 items-center justify-center gap-2 rounded-[8px] px-4 text-[14px] font-medium outline-none transition-[transform,background-color,opacity] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
              match ? "bg-ink text-paper active:scale-[0.97]" : "bg-ink text-paper opacity-40",
            )}
          >
            {busy && (
              <svg viewBox="0 0 16 16" className="h-4 w-4 animate-spin motion-reduce:animate-none" fill="none" aria-hidden>
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
                <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            )}
            {busy ? "Deleting…" : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default TypeConfirmDialog;
