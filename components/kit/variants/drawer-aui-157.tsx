"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui157-in { from { opacity: 0; transform: translateX(24px) } to { opacity: 1; transform: none } }
@keyframes aui157-out { from { opacity: 1; transform: none } to { opacity: 0; transform: translateX(24px) } }
@keyframes aui157-swap { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui157, .aui157 * { animation-duration: 1ms !important } }
`;

export interface InspectorPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** A line under the title, e.g. an id or a status. */
  subtitle?: ReactNode;
  /** Changes the key of the body so it cross-fades when you step to another record. */
  itemKey?: string | number;
  /** Show the previous record. Leave out to disable the button. */
  onPrev?: () => void;
  /** Show the next record. Leave out to disable the button. */
  onNext?: () => void;
  /** e.g. "3 of 12". */
  position?: string;
  children?: ReactNode;
  /** Buttons pinned to the bottom. */
  footer?: ReactNode;
  className?: string;
}

const iconBtn =
  "flex size-8 items-center justify-center rounded-[7px] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-40";

const kbd =
  "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] bg-paper px-1 font-sans text-[11px] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),inset_0_1px_0_var(--color-highlight)]";

const Svg = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
    <path d={d} />
  </svg>
);

/**
 * aui-157 · A non-modal detail panel that slides over the right side of a list. The list stays usable, so you
 * can click another row and the panel just swaps its content. Step through records with the arrows, J and K,
 * or ↑ ↓ while focus is inside. Escape closes it and puts focus back where it came from. Put it inside a
 * positioned container.
 */
export function InspectorPanel({ open, onOpenChange, title, subtitle, itemKey, onPrev, onNext, position, children, footer, className }: InspectorPanelProps) {
  const uid = useId();
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const panel = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // Opening moves focus to the title, so screen readers hear what opened. Remember who opened it.
  useLayoutEffect(() => {
    if (!open || !panel.current) return;
    if (!panel.current.contains(document.activeElement)) opener.current = document.activeElement as HTMLElement | null;
    heading.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (open || !mounted) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setMounted(false), reduce ? 0 : 220);
    if (panel.current?.contains(document.activeElement)) opener.current?.focus({ preventScroll: true });
    return () => clearTimeout(t);
  }, [open, mounted]);

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const typing = (e.target as HTMLElement).closest("input,textarea,select,[contenteditable=true]");
    if (e.key === "Escape") {
      e.stopPropagation();
      onOpenChange(false);
    } else if (!typing && (e.key === "j" || e.key === "ArrowDown") && onNext) {
      e.preventDefault();
      onNext();
    } else if (!typing && (e.key === "k" || e.key === "ArrowUp") && onPrev) {
      e.preventDefault();
      onPrev();
    }
  };

  if (!mounted) return null;

  return (
    <aside
      ref={panel}
      aria-labelledby={`${uid}-t`}
      onKeyDown={onKey}
      className={cx(
        "aui157 absolute inset-y-2 right-2 z-20 flex w-[min(360px,calc(100%-16px))] flex-col overflow-hidden rounded-[12px] bg-paper",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_24px_48px_-18px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]",
        open ? "animate-[aui157-in_.42s_cubic-bezier(.16,1,.3,1)_both]" : "pointer-events-none animate-[aui157-out_.22s_cubic-bezier(.16,1,.3,1)_both]",
        className,
      )}
    >
      <style href="asta-aui157" precedence="asta">{CSS}</style>
      <div className="flex h-12 shrink-0 items-center gap-0.5 border-b border-line px-2">
        <button type="button" onClick={onPrev} disabled={!onPrev} aria-label="Previous record" aria-keyshortcuts="K" className={iconBtn}>
          <Svg d="M4 10l4-4 4 4" />
        </button>
        <button type="button" onClick={onNext} disabled={!onNext} aria-label="Next record" aria-keyshortcuts="J" className={iconBtn}>
          <Svg d="M4 6l4 4 4-4" />
        </button>
        {position && <span className="ml-1.5 text-[12px] tabular-nums text-mute">{position}</span>}
        <span className="flex-1" />
        <span className="mr-1.5 hidden items-center gap-1 text-[11.5px] text-mute sm:inline-flex">
          <kbd className={kbd}>J</kbd>
          <kbd className={kbd}>K</kbd>
          <span className="ml-0.5">to step</span>
        </span>
        <button type="button" onClick={() => onOpenChange(false)} aria-label="Close details" className={iconBtn}>
          <Svg d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
        </button>
      </div>
      <div className="px-5 pb-4 pt-5">
        <h2 id={`${uid}-t`} ref={heading} tabIndex={-1} className="text-balance text-[16px] font-medium tracking-[-0.02em] text-ink outline-none">
          <span key={itemKey} className="block animate-[aui157-swap_.35s_cubic-bezier(.16,1,.3,1)_both]">
            {title}
          </span>
        </h2>
        {subtitle && <div className="mt-1 text-[13px] text-mute">{subtitle}</div>}
      </div>
      <div key={itemKey} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 animate-[aui157-swap_.35s_cubic-bezier(.16,1,.3,1)_60ms_both]">
        {children}
      </div>
      {footer && <div className="flex shrink-0 gap-2 border-t border-line bg-[color-mix(in_srgb,var(--color-paper-2)_50%,var(--color-paper))] px-4 py-3">{footer}</div>}
    </aside>
  );
}

export default InspectorPanel;
