"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type ToastTone = "default" | "success" | "error";
export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  action?: { label: string; onClick: () => void };
  /** Milliseconds before it leaves on its own. Default 4000. */
  duration?: number;
}
interface ToastData extends ToastInput {
  id: string;
  leaving?: "down" | "left" | "right";
}

interface Ctx {
  toast: (t: ToastInput) => string;
  dismiss: (id: string) => void;
}
const ToastCtx = createContext<Ctx | null>(null);

/** `const { toast } = useToast(); toast({ title: "Saved", tone: "success" })` inside a `<Toaster>`. */
export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used inside <Toaster>");
  return ctx;
}

const GAP = 8;
// shortcut: an open pile shows 5 at most so it fits a phone; make it scroll if you ever need more.
const OPEN_MAX = 5;
const EASE = "cubic-bezier(.16,1,.3,1)";
const SPRING = "linear(0,.012 1.6%,.05 3.4%,.19 7.5%,.55 16%,.78 23%,.92 30%,.99 38%,1.015 46%,1.018 54%,1.008 68%,1)";

const CSS = `
@keyframes asta-toast-tick { from { stroke-dashoffset: 24 } }
@keyframes asta-toast-nudge { 25% { transform: translateX(-2px) } 60% { transform: translateX(2px) } }
.asta-toast-tick { stroke-dasharray: 24; animation: asta-toast-tick .4s .18s ${EASE} backwards }
.asta-toast-nudge { animation: asta-toast-nudge .18s .12s 2 }
@media (prefers-reduced-motion: reduce) { .asta-toast-tick, .asta-toast-nudge { animation: none } }
`;

export interface ToasterProps {
  children: ReactNode;
  /** How many stay visible in the stack. */
  max?: number;
  /** Position inside the nearest positioned parent instead of the viewport. */
  contained?: boolean;
}

/**
 * Provider + viewport. Toasts pile up at the bottom right, tucked behind each other. Hover, focus or tap the
 * pile to spread it out (a tap keeps it open), then read, clear or swipe them away. Timers wait meanwhile, and
 * while the tab is hidden.
 */
export function Toaster({ children, max = 3, contained = false }: ToasterProps) {
  const [list, setList] = useState<ToastData[]>([]);
  const [heights, setHeights] = useState<Record<string, number>>({});
  const [held, setHeld] = useState({ hover: false, focus: false, pinned: false });
  const [away, setAway] = useState(false);
  const section = useRef<HTMLElement>(null);
  const seq = useRef(0);

  const hold = useCallback((h: Partial<typeof held>) => setHeld((cur) => ({ ...cur, ...h })), []);
  const letGo = useCallback(() => setHeld({ hover: false, focus: false, pinned: false }), []);

  const dismiss = useCallback((id: string, dir: ToastData["leaving"] = "down") => {
    setList((l) => l.map((t) => (t.id === id ? { ...t, leaving: dir } : t)));
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 200);
  }, []);
  const toast = useCallback((t: ToastInput) => {
    seq.current += 1;
    const id = `t${seq.current}`;
    setList((l) => [...l, { ...t, id }]);
    return id;
  }, []);
  const ctx = useMemo(() => ({ toast, dismiss: (id: string) => dismiss(id) }), [toast, dismiss]);

  const live = list.filter((t) => !t.leaving).reverse(); // newest first
  const holding = held.hover || held.focus || held.pinned;
  // The last toast left while the pile was held open: let go, or the next one would never time out.
  if (holding && live.length === 0) letGo();
  const isOpen = holding && live.length > 0;
  const front = live[0] ? heights[live[0].id] : undefined;
  const shown = isOpen ? Math.max(max, OPEN_MAX) : max;
  const tall = (n: number) => live.slice(0, n).reduce((a, x) => a + (heights[x.id] ?? 64) + GAP, 0);

  useEffect(() => {
    const onVisible = () => setAway(document.hidden);
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);

  // While it's open: a tap outside or Escape closes the pile. Escape on a focused toast dismisses that one.
  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e: PointerEvent) => !section.current?.contains(e.target as Node) && letGo();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      const id = (document.activeElement?.closest("li[data-toast]") as HTMLElement | null)?.dataset.toast;
      if (id && section.current?.contains(document.activeElement)) {
        focusNext(section.current, id);
        dismiss(id);
      } else letGo();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen, dismiss, letGo]);

  const many = isOpen && live.length > 1;
  const small =
    "h-8 rounded-lg bg-paper px-3 text-[12.5px] font-medium text-ink-2 outline-none shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_6px_16px_-8px_rgb(0_0_0/0.35)] transition-[color,transform] duration-150 hover:text-ink active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50";

  return (
    <ToastCtx.Provider value={ctx}>
      {children}
      <section
        ref={section}
        aria-label="Notifications"
        onPointerEnter={(e) => e.pointerType === "mouse" && hold({ hover: true })}
        onPointerLeave={(e) => e.pointerType === "mouse" && hold({ hover: false })}
        onFocus={(e) => e.target.matches(":focus-visible") && hold({ focus: true })}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && hold({ focus: false })}
        className={cx(contained ? "absolute" : "fixed", "bottom-4 left-4 right-4 z-[60] sm:left-auto sm:w-[350px]")}
      >
        <style href="asta-toast" precedence="asta">
          {CSS}
        </style>
        {/* Covers the gaps, so moving between toasts never closes the pile. */}
        {isOpen && <div aria-hidden className="absolute inset-x-0 bottom-0" style={{ height: tall(shown) + (many ? 40 : 0) }} />}
        <ol aria-live="polite" className="relative">
          {/* Newest first, so Tab goes from the front of the pile to the back. */}
          {[...list].reverse().map((t) => {
            const i = live.indexOf(t);
            return (
              <Toast
                key={t.id}
                data={t}
                index={i}
                y={i <= 0 ? 0 : isOpen ? -tall(i) : -i * 11}
                scale={isOpen || i <= 0 ? 1 : 1 - i * 0.05}
                hidden={i >= shown}
                clamp={!isOpen && i > 0 ? front : undefined}
                paused={isOpen || away}
                onHeight={(h) => setHeights((m) => (m[t.id] === h ? m : { ...m, [t.id]: h }))}
                onTap={() => hold({ pinned: true })}
                dismiss={dismiss}
              />
            );
          })}
        </ol>
        <div
          inert={!many}
          className="absolute bottom-0 right-0 flex gap-1.5 motion-reduce:!transition-none"
          style={{
            transform: `translate3d(0, ${many ? -tall(shown) : -24}px, 0)`,
            opacity: many ? 1 : 0,
            transition: many ? `transform .5s ${SPRING}, opacity .2s ease .1s` : "opacity .1s ease",
          }}
        >
          <button type="button" onClick={letGo} className={small}>
            Show less
          </button>
          <button
            type="button"
            onClick={() => {
              live.forEach((t, i) => setTimeout(() => dismiss(t.id, "right"), Math.min(i, OPEN_MAX) * 40));
              letGo();
            }}
            className={small}
          >
            Clear all
          </button>
        </div>
      </section>
    </ToastCtx.Provider>
  );
}

/** Moves focus to another toast before this one goes, so a keyboard user keeps their place. */
function focusNext(root: HTMLElement | null, id: string) {
  root?.querySelector<HTMLElement>(`li[data-toast]:not([data-toast="${id}"]):not([inert]) button`)?.focus();
}

const TONE: Record<ToastTone, { className: string; icon: string; path: string } | null> = {
  default: null,
  success: { className: "bg-brand text-on-brand", icon: "asta-toast-tick", path: "M5 12.5l4.5 4.5L19 7.5" },
  error: { className: "bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)] text-ink", icon: "asta-toast-nudge", path: "M12 7.5v5M12 16h.01" },
};

function Toast({
  data,
  index,
  y,
  scale,
  hidden,
  clamp,
  paused,
  onHeight,
  onTap,
  dismiss,
}: {
  data: ToastData;
  index: number;
  y: number;
  scale: number;
  hidden: boolean;
  clamp?: number;
  paused: boolean;
  onHeight: (h: number) => void;
  onTap: () => void;
  dismiss: (id: string, dir: ToastData["leaving"]) => void;
}) {
  const item = useRef<HTMLLIElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; t: number } | null>(null);
  const left = useRef(data.duration ?? 4000);
  const onDismiss = (dir: ToastData["leaving"]) => {
    if (item.current?.contains(document.activeElement)) focusNext(item.current.closest("section"), data.id);
    dismiss(data.id, dir);
  };

  // Report the height when it actually changes, not on every render (a swipe re-renders per move).
  const heightCb = useRef(onHeight);
  useLayoutEffect(() => {
    heightCb.current = onHeight;
  });
  useLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    heightCb.current(el.offsetHeight);
    const ro = new ResizeObserver(() => heightCb.current(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const r = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(r);
  }, []);
  // Auto-dismiss, paused while the pile is open or the tab is hidden.
  useEffect(() => {
    if (paused || data.leaving) return;
    const start = Date.now();
    const id = setTimeout(() => dismiss(data.id, "down"), left.current);
    return () => {
      clearTimeout(id);
      left.current = Math.max(800, left.current - (Date.now() - start));
    };
  }, [paused, data.leaving, data.id, dismiss]);

  const tone = TONE[data.tone ?? "default"];
  const leaving = data.leaving;
  const tx = leaving === "left" ? -380 : leaving === "right" ? 380 : dx;
  const ty = !shown ? 32 : leaving === "down" ? y + 12 : y;
  const off = !shown || !!leaving || hidden;

  return (
    <li
      ref={item}
      data-toast={data.id}
      inert={off || clamp !== undefined}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, t: Date.now() };
        setDragging(true);
      }}
      onPointerMove={(e) => drag.current && setDx(e.clientX - drag.current.x)}
      onPointerUp={(e) => {
        if (!drag.current) return;
        const d = e.clientX - drag.current.x;
        const v = Math.abs(d) / Math.max(1, Date.now() - drag.current.t);
        drag.current = null;
        setDragging(false);
        if (Math.abs(d) > 90 || (Math.abs(d) > 12 && v > 0.6)) onDismiss(d < 0 ? "left" : "right");
        else {
          setDx(0);
          if (Math.abs(d) < 6) onTap();
        }
      }}
      onPointerCancel={() => {
        drag.current = null;
        setDragging(false);
        setDx(0);
      }}
      className="absolute bottom-0 left-0 right-0 origin-bottom touch-pan-y select-none overflow-hidden rounded-xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_2px_4px_rgb(0_0_0/0.06),0_16px_36px_-14px_rgb(0_0_0/0.38)] motion-reduce:!transition-none"
      style={{
        zIndex: 100 - Math.max(0, index),
        transform: `translate3d(${tx}px, ${ty}px, 0) scale(${shown ? scale : 0.96})`,
        opacity: off ? 0 : dragging ? 1 - Math.min(0.7, Math.abs(dx) / 260) : 1,
        height: clamp,
        pointerEvents: off ? "none" : undefined,
        // perf-ok: only a tucked card's height moves, to match the one in front.
        transition: dragging ? "none" : leaving ? `transform .2s ${EASE}, opacity .15s ease` : `transform .55s ${SPRING}, opacity .25s ease, height .35s ${EASE}`,
      }}
    >
      <div ref={inner} className={cx("flex items-start gap-3 p-3.5 pr-3 transition-opacity duration-200", clamp !== undefined && "opacity-0")}>
        {tone && (
          <span className={cx("mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full", tone.className)}>
            <svg viewBox="0 0 24 24" className={cx("h-3 w-3", tone.icon)} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={tone.path} />
            </svg>
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-medium leading-5 tracking-[-0.01em] text-ink">{data.title}</p>
          {data.description && <p className="mt-0.5 text-[12.5px] leading-snug text-mute">{data.description}</p>}
        </div>
        {data.action ? (
          <button
            type="button"
            onClick={() => {
              data.action!.onClick();
              onDismiss("down");
            }}
            className="h-7 shrink-0 rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] px-2.5 text-[12px] font-medium text-brand outline-none transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_20%,transparent)] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            {data.action.label}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onDismiss("down")}
            aria-label="Dismiss"
            className="-my-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-ink/6 hover:text-ink active:scale-[0.92] focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m5 5 14 14" />
              <path d="M19 5 5 19" />
            </svg>
          </button>
        )}
      </div>
    </li>
  );
}

export default Toaster;
