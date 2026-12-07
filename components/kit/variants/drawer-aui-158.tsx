"use client";

import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface SnapSheetProps {
  /** Open to full height. Pass with `onExpandedChange` to control it. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Always visible: the part that peeks above the bottom edge. */
  summary: ReactNode;
  /** Shown once the sheet is pulled up. */
  children?: ReactNode;
  /** How much of the sheet peeks while collapsed, in px. Default 120. */
  peek?: number;
  /** Accessible names for the handle. */
  labels?: { expand: string; collapse: string };
  className?: string;
}

/**
 * aui-158 · A bottom sheet with two resting points, like the order card in a delivery app. It always peeks with
 * a summary and never covers the whole screen. Drag the handle up or down, flick it, or press it to switch.
 * Pulled up, it dims what’s behind and Escape or a tap outside lowers it. Lowered, the hidden part is inert.
 * Put it inside a positioned container.
 */
export function SnapSheet({ expanded, defaultExpanded = false, onExpandedChange, summary, children, peek = 120, labels = { expand: "Show details", collapse: "Hide details" }, className }: SnapSheetProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultExpanded);
  const open = expanded ?? inner;
  const sheet = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; t: number; dy: number; v: number; travel: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  const set = (v: boolean) => {
    if (expanded === undefined) setInner(v);
    onExpandedChange?.(v);
  };

  const base = open ? "0px" : `100% - ${peek}px`;

  // Dragging writes transform and opacity straight to the DOM: no re-render per move.
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !sheet.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, t: e.timeStamp, dy: 0, v: 0, travel: Math.max(1, sheet.current.offsetHeight - peek), moved: false };
    sheet.current.style.transition = "none";
    if (overlay.current) overlay.current.style.transition = "none";
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const s = sheet.current;
    if (!d || !s) return;
    const raw = e.clientY - d.y;
    if (Math.abs(raw) > 4) d.moved = true;
    // Past either resting point the sheet resists.
    const lo = open ? 0 : -d.travel;
    const hi = open ? d.travel : 0;
    const dy = raw < lo ? lo - Math.sqrt(lo - raw) * 2 : raw > hi ? hi + Math.sqrt(raw - hi) * 2 : raw;
    d.v = (dy - d.dy) / Math.max(1, e.timeStamp - d.t);
    d.t = e.timeStamp;
    d.dy = dy;
    s.style.transform = `translateY(calc(${base} + ${dy}px))`;
    if (overlay.current) {
      const shown = open ? 1 - Math.max(0, dy) / d.travel : Math.max(0, -dy) / d.travel;
      overlay.current.style.opacity = String(Math.min(1, Math.max(0, shown)));
    }
  };
  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    const s = sheet.current;
    if (!d || !s) return;
    s.style.transition = "";
    s.style.transform = "";
    if (overlay.current) {
      overlay.current.style.transition = "";
      overlay.current.style.opacity = "";
    }
    if (!d.moved) return;
    suppressClick.current = true;
    const far = Math.abs(d.dy) > d.travel * 0.25;
    const flick = Math.abs(d.v) > 0.5;
    if (open && (d.dy > 0 && (far || flick))) set(false);
    else if (!open && d.dy < 0 && (far || flick)) set(true);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      set(false);
    }
  };

  return (
    <div className={cx("pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]", className)}>
      <div
        ref={overlay}
        aria-hidden
        onClick={() => set(false)}
        className={cx("absolute inset-0 bg-[color-mix(in_srgb,var(--color-ink)_24%,transparent)] motion-reduce:!transition-none", open ? "pointer-events-auto opacity-100" : "opacity-0")}
        style={{ transition: `opacity .45s ${EASE}` }}
      />
      <div
        ref={sheet}
        role="region"
        aria-labelledby={`${uid}-h`}
        onKeyDown={onKey}
        className="pointer-events-auto absolute inset-x-0 bottom-0 mx-auto flex max-h-[calc(100%-40px)] max-w-[560px] flex-col rounded-t-[18px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_-1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_-16px_40px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)] will-change-transform motion-reduce:!transition-none"
        style={{ transform: `translateY(calc(${base}))`, transition: `transform .5s ${EASE}` }}
      >
        <div onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} className="shrink-0 cursor-grab select-none [touch-action:none] active:cursor-grabbing">
          <button
            id={`${uid}-h`}
            type="button"
            aria-expanded={open}
            aria-controls={`${uid}-b`}
            aria-label={open ? labels.collapse : labels.expand}
            onClick={() => {
              if (suppressClick.current) {
                suppressClick.current = false;
                return;
              }
              set(!open);
            }}
            className="group/h flex w-full justify-center pb-2 pt-3 outline-none"
          >
            <span className="h-[5px] w-9 rounded-full bg-[color-mix(in_srgb,var(--color-ink)_16%,transparent)] transition-[transform,background-color] duration-200 group-hover/h:bg-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] group-focus-visible/h:bg-brand group-focus-visible/h:scale-x-125" />
          </button>
          <div className="px-5 pb-4 sm:px-6" style={{ minHeight: peek - 26 }}>
            {summary}
          </div>
        </div>
        <div id={`${uid}-b`} inert={!open || undefined} className={cx("min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 transition-opacity duration-300 sm:px-6", !open && "opacity-0")}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default SnapSheet;
