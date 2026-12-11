"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export type DrawerSide = "right" | "left" | "bottom";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Which edge the sheet slides in from. */
  side?: DrawerSide;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons row pinned to the bottom of the sheet. */
  footer?: ReactNode;
  /** Keep the overlay inside the nearest positioned parent instead of the whole viewport. */
  contained?: boolean;
  /** Drag the header toward the edge to close. Set false to turn that off. */
  draggable?: boolean;
  className?: string;
}

// The page behind steps back, away from the sheet.
const BACK: Record<DrawerSide, number> = { right: -14, left: 14, bottom: 0 };

const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const offscreen = (side: DrawerSide) =>
  side === "right" ? "translateX(calc(100% + 16px))" : side === "left" ? "translateX(calc(-100% - 16px))" : "translateY(calc(100% + 16px))";

/**
 * A side sheet that slides in from the right, the left or the bottom over a fading overlay. Escape or a click
 * on the overlay closes it, Tab stays inside while it's open, and focus goes back to whatever opened it.
 * Drag the header toward the edge to dismiss: it follows the finger and resists the other way. Mark the page
 * behind with `data-drawer-page` and it steps back while the drawer is up. Put `data-autofocus` on the field
 * that should take focus first.
 */
export function Drawer({ open, onOpenChange, side = "right", title, description, children, footer, contained = false, draggable = true, className }: DrawerProps) {
  // Stays mounted through the exit animation, then unmounts itself.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  const uid = useId();
  const panel = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const layerEl = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLElement | null>(null);
  const drag = useRef<{ at: number; t: number; d: number; v: number; size: number } | null>(null);

  // 1: the page is fully back. 0: in place.
  const push = (k: number, ms: number) => {
    const el = page.current;
    if (!el || still()) return;
    el.style.transition = ms ? `transform ${ms}ms ${EASE}` : "none";
    el.style.transform = k ? `translateX(${BACK[side] * k}px) scale(${1 - 0.04 * k})` : "";
  };

  // Enter: slide in and take focus. Layout effect, so the active element is still the opener.
  useLayoutEffect(() => {
    const p = panel.current;
    if (!open || !p) return;
    if (!p.contains(document.activeElement)) opener.current = document.activeElement as HTMLElement | null;
    const first = p.querySelector<HTMLElement>("[data-autofocus]") ?? p.querySelector<HTMLElement>(`[data-body] ${FOCUSABLE}`) ?? p;
    first.focus({ preventScroll: true });
    // Reopened mid-exit: drop the exit animation and any leftover drag offset.
    for (const el of [p, overlay.current]) {
      el?.getAnimations().forEach((a) => a.cancel());
      el?.style.removeProperty(el === p ? "transform" : "opacity");
    }
    page.current = (contained ? layerEl.current?.parentElement : document.body)?.querySelector<HTMLElement>("[data-drawer-page]") ?? null;
    if (still()) return;
    push(1, 380);
    p.animate([{ transform: offscreen(side) }, { transform: "none" }], { duration: 380, easing: EASE });
    overlay.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE });
    // `push` only reads `side`, which is a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, side, contained]);

  // Unmounted while open: put the page back.
  useEffect(
    () => () => {
      page.current?.style.removeProperty("transform");
    },
    [],
  );

  // Exit: slide out from wherever the sheet is (a drag may have moved it), then unmount and return focus.
  useEffect(() => {
    if (open || !mounted) return;
    const p = panel.current;
    if (!p) return;
    const from = getComputedStyle(p).transform;
    const ms = still() ? 0 : 220;
    push(0, ms);
    overlay.current?.animate([{ opacity: getComputedStyle(overlay.current).opacity }, { opacity: 0 }], { duration: ms, easing: EASE, fill: "forwards" });
    const a = p.animate([{ transform: from === "none" ? "none" : from }, { transform: offscreen(side) }], { duration: ms, easing: EASE, fill: "forwards" });
    a.onfinish = () => {
      setMounted(false);
      opener.current?.focus({ preventScroll: true });
      opener.current = null;
    };
    return () => {
      a.onfinish = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted, side]);

  // Lock page scroll while a viewport drawer is up.
  useEffect(() => {
    if (!mounted || contained) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, contained]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onOpenChange(false);
      return;
    }
    if (e.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return e.preventDefault();
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Drag the header to close: the sheet, the overlay and the page follow the pointer, no re-renders.
  const bottom = side === "bottom";
  const sign = side === "left" ? -1 : 1;
  const shift = (d: number) => (bottom ? `translateY(${d}px)` : `translateX(${d * sign}px)`);
  const onDragStart = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggable || e.button !== 0 || !open || (e.target as Element).closest("button, a, input")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Measure the sheet once per drag; moves only write transform and opacity.
    const p = panel.current;
    drag.current = { at: bottom ? e.clientY : e.clientX, t: e.timeStamp, d: 0, v: 0, size: (bottom ? p?.offsetHeight : p?.offsetWidth) || 1 };
    p?.getAnimations().forEach((a) => a.cancel());
  };
  const onDragMove = (e: PointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    const p = panel.current;
    if (!g || !p) return;
    const raw = ((bottom ? e.clientY : e.clientX) - g.at) * sign;
    // Toward the edge it follows 1:1. The other way it's a rubber band.
    const d = raw < 0 ? -Math.sqrt(-raw) * 2 : raw;
    g.v = (d - g.d) / Math.max(1, e.timeStamp - g.t);
    g.t = e.timeStamp;
    g.d = d;
    const left = Math.max(0, 1 - Math.max(0, d) / g.size);
    p.style.transform = shift(d);
    if (overlay.current) overlay.current.style.opacity = String(left);
    push(left, 0);
  };
  const onDragEnd = () => {
    const g = drag.current;
    const p = panel.current;
    drag.current = null;
    if (!g || !p) return;
    if (g.d > g.size * 0.3 || g.v > 0.6) return onOpenChange(false);
    const from = p.style.transform;
    p.style.transform = "";
    if (overlay.current) overlay.current.style.opacity = "";
    push(1, 420);
    if (from && !still()) p.animate([{ transform: from }, { transform: "none" }], { duration: 420, easing: EASE });
  };
  const grip = draggable
    ? {
        onPointerDown: onDragStart,
        onPointerMove: onDragMove,
        onPointerUp: onDragEnd,
        onPointerCancel: onDragEnd,
        className: cx("shrink-0 cursor-grab select-none active:cursor-grabbing", bottom ? "[touch-action:none]" : "[touch-action:pan-y]"),
      }
    : { className: "shrink-0" };

  if (!mounted || typeof document === "undefined") return null;

  const layer = (
    <div ref={layerEl} className={cx(contained ? "absolute" : "fixed", "inset-0 z-50 overflow-hidden", contained && "rounded-[inherit]")}>
      <div ref={overlay} aria-hidden onClick={() => onOpenChange(false)} className="absolute inset-0 bg-black/40 will-change-[opacity]" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        aria-describedby={description ? `${uid}-desc` : undefined}
        tabIndex={-1}
        onKeyDown={onKey}
        className={cx(
          "absolute flex flex-col overflow-hidden rounded-[14px] bg-paper outline-none will-change-transform",
          "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_24px_64px_-24px_rgb(0_0_0/0.6)]",
          side === "right" && "inset-y-2 right-2 w-[min(400px,calc(100%-48px))]",
          side === "left" && "inset-y-2 left-2 w-[min(400px,calc(100%-48px))]",
          bottom && "inset-x-2 bottom-2 mx-auto max-h-[calc(100%-56px)] max-w-[520px]",
          className,
        )}
      >
        <div {...grip}>
          {bottom && <span aria-hidden className="mx-auto mt-2.5 block h-1 w-9 rounded-full bg-ink/20" />}
          <div className={cx("flex items-start justify-between gap-4 px-5", bottom ? "pt-3" : "pt-5")}>
            <div className="min-w-0">
              <h2 id={`${uid}-title`} className="text-[17px] font-medium tracking-[-0.02em] text-ink">
                {title}
              </h2>
              {description && (
                <p id={`${uid}-desc`} className="mt-1 text-[13.5px] leading-relaxed text-mute">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => onOpenChange(false)}
              className="-mr-1.5 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-mute outline-none transition-colors duration-200 hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m5 5 14 14" />
                <path d="M19 5 5 19" />
              </svg>
            </button>
          </div>
        </div>
        <div data-body className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 pt-4">
          {children}
        </div>
        {footer && <div className="flex shrink-0 flex-col-reverse gap-2 px-5 pb-5 sm:flex-row sm:justify-end">{footer}</div>}
      </div>
    </div>
  );

  return contained ? layer : createPortal(layer, document.body);
}

export default Drawer;
