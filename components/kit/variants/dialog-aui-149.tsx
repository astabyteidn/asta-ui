"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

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
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_32px_64px_-20px_color-mix(in_srgb,var(--color-ink)_36%,transparent)]",
        "backdrop:bg-[color-mix(in_srgb,var(--color-ink)_32%,transparent)]",
        className,
      )}
    >
      <style href="asta-type-confirm" precedence="asta">
        {CSS}
      </style>
      <form onSubmit={submit} className="p-5 sm:p-6" noValidate>
        <div className="flex items-start gap-3">
          <span aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 4.5h11M6 4.5V3c0-.3.2-.5.5-.5h3c.3 0 .5.2.5.5v1.5M4 4.5l.6 8.6c0 .5.5.9 1 .9h4.8c.5 0 1-.4 1-.9l.6-8.6" />
            </svg>
          </span>
          <div className="min-w-0 pt-0.5">
            <h2 id={`${uid}-t`} className="text-balance text-[16px] font-medium tracking-[-0.02em] text-ink">
              {title}
            </h2>
            <p id={`${uid}-d`} className="mt-1 text-pretty text-[13.5px] leading-relaxed text-ink-2">
              This can&apos;t be undone. <span className="font-medium text-ink">{confirmText}</span> goes away for everyone on the team.
            </p>
          </div>
        </div>

        {consequences.length > 0 && (
          <ul className="mt-5 space-y-2 rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {consequences.map((c) => (
              <li key={c} className="flex gap-2 text-[13px] leading-snug text-ink-2">
                <svg aria-hidden viewBox="0 0 16 16" className="mt-px h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
                  <path d="m5 5 6 6M11 5l-6 6" />
                </svg>
                {c}
              </li>
            ))}
          </ul>
        )}

        <label htmlFor={`${uid}-f`} className="mt-5 block text-[13px] text-ink-2">
          Type <span className="select-all rounded-[5px] bg-paper-2 px-1.5 py-0.5 font-mono text-[12px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{confirmText}</span> to confirm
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
            "mt-2 h-10 w-full rounded-[8px] bg-paper px-3 font-mono text-[16px] text-ink outline-none transition-[box-shadow] duration-150 sm:text-[13.5px] disabled:opacity-60",
            showMismatch
              ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
              : "shadow-[inset_0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_13%,transparent)] focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]",
          )}
        />
        <p id={`${uid}-m`} className="mt-1.5 min-h-[18px] text-[12.5px] text-ink" aria-live="polite">
          {showMismatch && "That doesn't match yet. Check the spelling and capitals."}
          {match && !error && (
            <span className="inline-flex items-center gap-1.5 text-mute">
              <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4 12 5.5 5.5L20 7" />
              </svg>
              Matches. You can delete now.
            </span>
          )}
        </p>

        {error && (
          <p role="alert" className="mt-1 rounded-[10px] bg-paper-2 px-3.5 py-2.5 text-[13px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]">
            <span className="font-medium">Not deleted. </span>
            {error}
          </p>
        )}

        <div className="-mx-5 mt-5 flex flex-col-reverse gap-2 border-t border-line px-5 pt-4 sm:-mx-6 sm:flex-row sm:justify-end sm:px-6">
          <Button variant="ghost" onClick={close} disabled={busy}>
            Keep project
          </Button>
          <Button type="submit" variant="danger" loading={busy} aria-disabled={!match || undefined} aria-label={busy ? "Deleting" : undefined}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

export default TypeConfirmDialog;
