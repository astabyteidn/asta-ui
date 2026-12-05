"use client";

import { useEffect, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui145-drain { from { transform: scaleX(1) } to { transform: scaleX(0.0001) } }
@media (prefers-reduced-motion: reduce) { .aui145 { transition: opacity .2s linear !important; transform: translateX(-50%) !important } .aui145-bar { opacity: 0 } }`;

export interface UndoSnackbarProps {
  /** Shows the bar. Change `id` to restart the timer for a new action. */
  open: boolean;
  /** Identifies the action. A new id restarts the timer. */
  id?: string | number;
  /** What just happened, e.g. "3 files moved to trash". */
  message?: string;
  /** Label of the action button. */
  actionLabel?: string;
  /** Reverses the action. The bar closes after. */
  onUndo?: () => void;
  /** Called when the time runs out, Esc is pressed or the close button is used. */
  onClose?: () => void;
  /** Milliseconds before it closes. Hover or focus pauses it. Default 6000. */
  duration?: number;
  /** Listen for ⌘Z / Ctrl+Z while open. */
  shortcut?: boolean;
  /** Position inside the nearest positioned parent instead of the viewport. */
  contained?: boolean;
  className?: string;
}

/**
 * aui-145 · One snackbar for undoable actions: delete, archive, move. It sits bottom centre in ink, a hairline
 * drains to show the time left, hover or focus pauses it, and ⌘Z / Ctrl+Z undoes from anywhere.
 */
export function UndoSnackbar({
  open,
  id = 0,
  message = "Item deleted",
  actionLabel = "Undo",
  onUndo,
  onClose,
  duration = 6000,
  shortcut = true,
  contained = false,
  className,
}: UndoSnackbarProps) {
  const [paused, setPaused] = useState(false);
  const [mac, setMac] = useState(true);
  // Keep the last message while the bar fades out.
  const [shown, setShown] = useState(message);
  if (open && message && message !== shown) setShown(message);
  const undo = useRef(onUndo);
  const close = useRef(onClose);
  useEffect(() => {
    undo.current = onUndo;
    close.current = onClose;
  });

  useEffect(() => {
    const t = window.setTimeout(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open || !shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "z" || !(e.metaKey || e.ctrlKey) || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      // Leave text fields their own undo.
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      undo.current?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, shortcut]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic
      inert={!open || undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setPaused(false)}
      onKeyDown={(e) => e.key === "Escape" && onClose?.()}
      className={cx(
        "aui145 bottom-4 left-1/2 z-40 w-[min(440px,calc(100%-32px))] transition-[transform,opacity] duration-300",
        contained ? "absolute" : "fixed",
        className,
      )}
      style={{
        transform: `translateX(-50%) translateY(${open ? 0 : 14}px) scale(${open ? 1 : 0.96})`,
        opacity: open ? 1 : 0,
        transitionTimingFunction: EASE,
        pointerEvents: open ? undefined : "none",
      }}
    >
      <style href="asta-aui145" precedence="asta">{CSS}</style>
      <div className="relative flex items-center gap-2 overflow-hidden rounded-[12px] bg-ink py-2 pl-4 pr-2 text-paper shadow-[0_14px_34px_-14px_rgb(0_0_0/0.5),inset_0_1px_0_rgb(255_255_255/0.08)]">
        <p className="min-w-0 flex-1 truncate text-[13.5px]">{shown}</p>
        {onUndo && (
          <button
            type="button"
            onClick={() => onUndo()}
            className="inline-flex h-8 shrink-0 items-center gap-2 rounded-[7px] px-2.5 text-[13px] font-medium text-paper outline-none transition-colors hover:bg-[rgb(255_255_255/0.1)] focus-visible:ring-2 focus-visible:ring-brand/70"
          >
            {actionLabel}
            {shortcut && (
              <kbd aria-hidden className="rounded-[4px] px-1 font-sans text-[11px] text-paper/70 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)] max-sm:hidden">
                {mac ? "⌘Z" : "Ctrl Z"}
              </kbd>
            )}
          </button>
        )}
        <button
          type="button"
          onClick={() => onClose?.()}
          aria-label="Dismiss"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] text-paper/70 outline-none transition-colors hover:bg-[rgb(255_255_255/0.1)] hover:text-paper focus-visible:ring-2 focus-visible:ring-brand/70"
        >
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
            <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
          </svg>
        </button>
        {/* The timer is the bar's own animation: it pauses with it and closes the snackbar when it ends. */}
        {open && (
          <span
            key={id}
            aria-hidden
            onAnimationEnd={() => close.current?.()}
            className="aui145-bar absolute inset-x-0 bottom-0 h-[2px] origin-left bg-brand"
            style={{ animation: `aui145-drain ${duration}ms linear both`, animationPlayState: paused ? "paused" : "running" }}
          />
        )}
      </div>
    </div>
  );
}

export default UndoSnackbar;
