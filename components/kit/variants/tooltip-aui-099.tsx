"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui099-in { from { opacity: 0; transform: translate(var(--aui099-x), 4px) scale(.96) } to { opacity: 1; transform: translate(var(--aui099-x), 0) scale(1) } }
@media (prefers-reduced-motion: reduce) { .aui099-pop { animation-duration: 1ms !important } }
`;

export interface GlossaryTermProps {
  /** The word in the sentence. */
  children: ReactNode;
  /** Short heading inside the bubble. Defaults to the term itself when it's a string. */
  term?: string;
  /** One or two sentences that explain the term. */
  definition: ReactNode;
  /** Optional "Read more" link. */
  href?: string;
  hrefLabel?: string;
  /** Hover delay in ms before it opens. Focus and tap open at once. */
  delay?: number;
  className?: string;
}

/**
 * aui-099 · A dotted term inside running text that explains itself. Hover or focus shows the definition, a tap
 * pins it open on touch screens, and the bubble may hold a link, so the pointer can move into it. Esc closes.
 */
export function GlossaryTerm({ children, term, definition, href, hrefLabel = "Read more", delay = 300, className }: GlossaryTermProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [shift, setShift] = useState(0);
  const wrap = useRef<HTMLSpanElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const later = (fn: () => void, ms: number) => {
    clear();
    timer.current = setTimeout(fn, ms);
  };
  const close = () => {
    clear();
    setOpen(false);
    setPinned(false);
  };

  useEffect(() => clear, []);

  // Keep the bubble on screen: measure once when it opens, not per frame.
  useLayoutEffect(() => {
    if (!open || !pop.current) return;
    const r = pop.current.getBoundingClientRect();
    const pad = 12;
    const vw = document.documentElement.clientWidth;
    const centre = r.left + r.width / 2 - shift;
    const left = centre - r.width / 2;
    const right = centre + r.width / 2;
    setShift(left < pad ? pad - left : right > vw - pad ? vw - pad - right : 0);
    // Shift is the output here, so it stays out of the deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // A pinned bubble closes on a press outside or on Escape anywhere.
  useEffect(() => {
    if (!open) return;
    const close = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      setOpen(false);
      setPinned(false);
    };
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        btn.current?.focus();
      }
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const label = term ?? (typeof children === "string" ? children : undefined);

  return (
    <span
      ref={wrap}
      className={cx("relative inline", className)}
      onPointerEnter={(e) => e.pointerType === "mouse" && later(() => setOpen(true), open ? 0 : delay)}
      onPointerLeave={(e) => e.pointerType === "mouse" && !pinned && later(() => setOpen(false), 140)}
    >
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onFocus={() => {
          clear();
          setOpen(true);
        }}
        onBlur={(e) => {
          if (!pinned && !wrap.current?.contains(e.relatedTarget as Node)) close();
        }}
        onClick={() => {
          clear();
          if (pinned) close();
          else {
            setPinned(true);
            setOpen(true);
          }
        }}
        className={cx(
          "inline cursor-help rounded-[3px] font-[inherit] text-[inherit] underline decoration-mute decoration-dotted decoration-[1.5px] underline-offset-[3px] outline-none",
          "transition-[color,text-decoration-color] duration-150 hover:text-ink hover:decoration-ink focus-visible:ring-2 focus-visible:ring-brand/50",
          open && "text-ink decoration-brand",
        )}
      >
        {children}
      </button>
      {open && (
        <span
          ref={pop}
          id={id}
          role="note"
          aria-label={label ? `Definition of ${label}` : "Definition"}
          className="aui099-pop absolute left-1/2 top-[calc(100%+8px)] z-30 block w-[min(300px,calc(100vw-24px))] rounded-[12px] bg-paper p-4 text-left shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]"
          style={{ ["--aui099-x" as string]: `calc(-50% + ${shift}px)`, transform: `translate(calc(-50% + ${shift}px), 0)`, animation: "aui099-in .22s cubic-bezier(.16,1,.3,1) both" }}
        >
          <style href="asta-tooltip-aui-099" precedence="asta">
            {CSS}
          </style>
          {label && (
            <span className="flex items-center gap-2 text-[13px] font-medium tracking-[-0.01em] text-ink">
              <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-[6px] bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3.5h4a1.5 1.5 0 0 1 1 .4 1.5 1.5 0 0 1 1-.4h4v9H9a1 1 0 0 0-1 1 1 1 0 0 0-1-1H3zM8 4v9.5" />
                </svg>
              </span>
              {label}
            </span>
          )}
          <span className="mt-1.5 block text-pretty text-[13px] font-normal leading-relaxed text-ink-2">{definition}</span>
          {href && (
            <a
              href={href}
              className="mt-2.5 inline-block rounded-[4px] text-[12.5px] font-medium text-brand underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              {hrefLabel} →
            </a>
          )}
        </span>
      )}
    </span>
  );
}

export default GlossaryTerm;
