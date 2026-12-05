"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui155-down { from { opacity: 0; transform: translateY(-4px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes aui155-up { from { opacity: 0; transform: translateY(4px) scale(.96) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui155 * { animation: none !important; transition: none !important } }
`;

/** Props to spread on your own trigger button. */
export interface ConfirmTriggerProps {
  onClick: () => void;
  "aria-expanded": boolean;
  "aria-haspopup": "dialog";
  "aria-controls": string;
}

export interface ConfirmPopoverProps {
  /** Text of the default trigger, or a render function for your own button. */
  trigger?: ReactNode | ((props: ConfirmTriggerProps) => ReactNode);
  title?: string;
  description?: ReactNode;
  /** Verb + object, e.g. "Delete 3 files". */
  confirmLabel?: string;
  cancelLabel?: string;
  /** Ask the person to type this before the confirm button works, e.g. the project name. */
  confirmText?: string;
  /** Opens above the trigger instead of below. */
  side?: "top" | "bottom";
  align?: "start" | "end";
  /** Resolve to close, reject (with a message) to keep it open and show why. */
  onConfirm?: () => Promise<void> | void;
  onCancel?: () => void;
  className?: string;
}

const Spinner = () => <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />;

/**
 * aui-155 · An inline confirm for destructive actions. Signature: a small panel that opens from the button itself
 * instead of a full-screen dialog, focus starts on the safe choice, an optional "type the name" check, and the
 * confirm button keeps its width while it works and fails in place.
 */
export function ConfirmPopover({
  trigger = "Delete",
  title = "Delete this item?",
  description = "This can't be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  confirmText,
  side = "bottom",
  align = "end",
  onConfirm,
  onCancel,
  className,
}: ConfirmPopoverProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  // The trigger is found by its aria-haspopup, so a custom trigger needs no ref.
  const focusTrigger = () => root.current?.querySelector<HTMLElement>('[aria-haspopup="dialog"]')?.focus();
  const first = useRef<HTMLElement | null>(null);
  const alive = useRef(true);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const close = (refocus = true) => {
    if (busy) return;
    setOpen(false);
    setTyped("");
    setError("");
    if (refocus) focusTrigger();
  };

  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setOpen(false);
        setTyped("");
        setError("");
        onCancel?.();
      }
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open, onCancel]);

  useEffect(() => {
    if (!shake || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    box.current?.animate([{ transform: "none" }, { transform: "translateX(-4px)" }, { transform: "translateX(3px)" }, { transform: "none" }], { duration: 300, easing: EASE });
  }, [shake]);

  const matches = !confirmText || typed.trim() === confirmText;
  const go = async () => {
    if (busy) return;
    if (!matches) {
      setError(`Type “${confirmText}” to confirm.`);
      setShake((n) => n + 1);
      first.current?.focus();
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onConfirm?.();
      if (!alive.current) return;
      setBusy(false);
      setOpen(false);
      setTyped("");
      focusTrigger();
    } catch (err) {
      if (!alive.current) return;
      setBusy(false);
      setError(err instanceof Error && err.message ? err.message : "That didn't work. Try again.");
      setShake((n) => n + 1);
    }
  };

  const tp: ConfirmTriggerProps = {
    onClick: () => {
      if (busy) return;
      if (!open) {
        setTyped("");
        setError("");
      }
      setOpen(!open);
    },
    "aria-expanded": open,
    "aria-haspopup": "dialog",
    "aria-controls": `${id}-p`,
  };

  return (
    <div ref={root} className={cx("aui155 relative inline-flex", className)}>
      <style href="asta-aui155" precedence="asta">
        {CSS}
      </style>
      {typeof trigger === "function" ? (
        trigger(tp)
      ) : (
        <button
          type="button"
          {...tp}
          className={cx(
            "inline-flex h-9 items-center gap-2 rounded-[8px] bg-paper px-3 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-[background-color,transform] duration-150 hover:bg-paper-2 active:scale-[.97] aria-expanded:bg-paper-2",
            FOCUS,
          )}
        >
          {trigger}
        </button>
      )}
      {open && (
        <div
          id={`${id}-p`}
          role="alertdialog"
          aria-modal="false"
          aria-labelledby={`${id}-t`}
          aria-describedby={`${id}-d`}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              close();
              onCancel?.();
            }
          }}
          onBlur={(e) => {
            if (!busy && !root.current?.contains(e.relatedTarget as Node | null) && e.relatedTarget) close(false);
          }}
          className={cx(
            "absolute z-50 w-[min(300px,calc(100vw-32px))] rounded-[12px] bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_2px_4px_rgb(0_0_0/0.04),0_16px_36px_-12px_rgb(0_0_0/0.3)]",
            side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
            align === "end" ? "right-0" : "left-0",
            side === "bottom" ? (align === "end" ? "origin-top-right" : "origin-top-left") : align === "end" ? "origin-bottom-right" : "origin-bottom-left",
          )}
          style={{ animation: `${side === "bottom" ? "aui155-down" : "aui155-up"} .2s ${EASE} both` }}
        >
          <div ref={box}>
            <p id={`${id}-t`} className="text-[14px] font-medium text-ink">
              {title}
            </p>
            <div id={`${id}-d`} className="mt-1 text-[13px] leading-relaxed text-ink-2">
              {description}
            </div>
            {confirmText && (
              <div className="mt-3">
                <label htmlFor={`${id}-i`} className="text-[12.5px] text-ink-2">
                  Type <span className="font-mono font-medium text-ink">{confirmText}</span> to confirm
                </label>
                <input
                  id={`${id}-i`}
                  ref={(el) => {
                    first.current = el;
                  }}
                  name="confirm"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={typed}
                  disabled={busy}
                  onChange={(e) => setTyped(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && go()}
                  aria-invalid={(!!error && !matches) || undefined}
                  className="mt-1.5 h-9 w-full rounded-[8px] bg-paper px-3 font-mono text-[16px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] outline-none transition-[box-shadow] duration-150 focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:text-[13px]"
                />
              </div>
            )}
            {error && (
              <p role="alert" className="mt-2.5 flex items-start gap-1.5 text-[12.5px] text-ink">
                <svg viewBox="0 0 16 16" className="mt-0.5 size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                  <circle cx="8" cy="8" r="6" />
                  <path d="M8 5v3.5M8 11h.01" />
                </svg>
                {error}
              </p>
            )}
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                ref={(el) => {
                  if (!confirmText) first.current = el;
                }}
                onClick={() => {
                  close();
                  onCancel?.();
                }}
                disabled={busy}
                className={cx("h-8 rounded-[7px] px-3 text-[13px] font-medium text-ink-2 hover:bg-paper-2 hover:text-ink disabled:opacity-45", FOCUS)}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={go}
                aria-busy={busy || undefined}
                aria-disabled={!matches || undefined}
                className={cx(
                  "relative h-8 rounded-[7px] bg-ink px-3 text-[13px] font-medium text-paper transition-[opacity,transform] duration-150 active:scale-[.97] aria-disabled:opacity-45",
                  FOCUS,
                )}
              >
                <span className={cx(busy && "opacity-0")}>{confirmLabel}</span>
                {busy && (
                  <span className="absolute inset-0 grid place-items-center">
                    <Spinner />
                    <span className="sr-only">Working</span>
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConfirmPopover;
