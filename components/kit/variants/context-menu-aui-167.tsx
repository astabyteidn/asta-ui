"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui167-in { from { opacity: 0; transform: scale(.95) } }
@keyframes aui167-out { to { opacity: 0; transform: scale(.98) } }
@media (prefers-reduced-motion: reduce) { .aui167 { animation-duration: 1ms !important } .aui167 * { transition: none !important } }`;

export interface QuickAction {
  id: string;
  /** Read by screen readers and shown under the row on hover or focus. */
  label: string;
  icon: ReactNode;
  /** Marks a toggle as on, e.g. Starred. */
  pressed?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface IconRowItem {
  label: string;
  icon?: ReactNode;
  /** Shown on the right, e.g. "⌘D". Display only. */
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

/** A row, or "separator" for a hairline between groups. */
export type IconRowEntry = IconRowItem | "separator";

export interface IconRowContextMenuProps {
  /** The everyday actions, drawn as one row of icon buttons at the top. Four or five read best. */
  quick: QuickAction[];
  /** Everything else, as a list under the row. */
  items: IconRowEntry[];
  /** The area that listens for right-click, long-press and Shift+F10. */
  children: ReactNode;
  /** A line at the top naming what the menu acts on, e.g. a file name. */
  heading?: ReactNode;
  /** Accessible name of the menu. */
  label?: string;
  disabled?: boolean;
  /** Long-press time on touch, in ms. */
  longPress?: number;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const PAD = 8;

/**
 * A right-click menu with the common actions as a row of icons on top and the rest as a list below, like a
 * file manager. Right-click, long-press or Shift+F10 opens it. Arrows move along the row and down the list,
 * Escape closes it and focus goes back to the target.
 */
export function IconRowContextMenu({ quick, items, children, heading, label = "Actions", disabled, longPress = 500, onOpenChange, className }: IconRowContextMenuProps) {
  const uid = useId();
  const target = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const press = useRef<{ t: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number; origin: string } | null>(null);
  const [closing, setClosing] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const list = items.filter((e): e is IconRowItem => e !== "separator");
  const q = quick.length;
  const enabled = [...quick.map((a) => !a.disabled), ...list.map((it) => !it.disabled)];

  const open = (x: number, y: number) => {
    if (disabled) return;
    setClosing(false);
    setPlace(null);
    setAt({ x, y });
    onOpenChange?.(true);
  };

  const close = (refocus: boolean) => {
    if (!at || closing) return;
    setClosing(true);
    onOpenChange?.(false);
    if (refocus) target.current?.focus({ preventScroll: true });
  };

  // Place it before paint, flipping left or up when the pointer is near an edge.
  useLayoutEffect(() => {
    const p = panel.current;
    if (!at || !p) return;
    const w = p.offsetWidth;
    const h = p.offsetHeight;
    const flipX = at.x + w > window.innerWidth - PAD;
    const flipY = at.y + h > window.innerHeight - PAD;
    const left = Math.max(PAD, flipX ? at.x - w : at.x);
    const top = Math.max(PAD, flipY ? Math.min(at.y - h, window.innerHeight - PAD - h) : at.y);
    setPlace({ left, top, origin: `${flipX ? "right" : "left"} ${flipY ? "bottom" : "top"}` });
  }, [at]);

  useEffect(() => {
    if (!place || closing) return;
    const first = enabled.findIndex(Boolean);
    refs.current[first]?.focus({ preventScroll: true });
    // Focus once, when the menu lands.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place]);

  useEffect(() => {
    if (!at || closing) return;
    const down = (e: Event) => {
      if (!panel.current?.contains(e.target as Node)) close(false);
    };
    const away = () => close(false);
    document.addEventListener("pointerdown", down, true);
    window.addEventListener("scroll", away, true);
    window.addEventListener("resize", away);
    window.addEventListener("blur", away);
    return () => {
      document.removeEventListener("pointerdown", down, true);
      window.removeEventListener("scroll", away, true);
      window.removeEventListener("resize", away);
      window.removeEventListener("blur", away);
    };
  });

  useEffect(() => () => clearTimeout(press.current?.t), []);

  /** The next enabled index from `from`, stepping by `step`, staying inside [lo, hi). -1 if none. */
  const seek = (from: number, step: 1 | -1, lo: number, hi: number) => {
    for (let i = from + step; i >= lo && i < hi; i += step) if (enabled[i]) return i;
    return -1;
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      return close(true);
    }
    const i = refs.current.findIndex((el) => el === document.activeElement);
    const total = q + list.length;
    const inRow = i > -1 && i < q;
    const firstRow = seek(-1, 1, 0, q);
    const firstList = seek(q - 1, 1, q, total);
    const lastList = seek(total, -1, q, total);
    let next = -1;
    if (inRow && e.key === "ArrowRight") next = seek(i, 1, 0, q) === -1 ? firstRow : seek(i, 1, 0, q);
    else if (inRow && e.key === "ArrowLeft") next = seek(i, -1, 0, q) === -1 ? seek(q, -1, 0, q) : seek(i, -1, 0, q);
    else if (e.key === "ArrowDown") next = inRow ? firstList : seek(i, 1, q, total) === -1 ? firstRow : seek(i, 1, q, total);
    else if (e.key === "ArrowUp") next = inRow ? lastList : seek(i, -1, q, total) === -1 ? firstRow : seek(i, -1, q, total);
    else if (e.key === "Home") next = enabled.indexOf(true);
    else if (e.key === "End") next = enabled.lastIndexOf(true);
    else return;
    e.preventDefault();
    if (next === -1) next = enabled.indexOf(true);
    refs.current[next]?.focus();
  };

  const pick = (fn?: () => void) => {
    close(true);
    fn?.();
  };

  const onTargetDown = (e: PointerEvent) => {
    if (e.pointerType !== "touch" || disabled) return;
    const x = e.clientX;
    const y = e.clientY;
    clearTimeout(press.current?.t);
    press.current = { x, y, t: setTimeout(() => open(x, y), longPress) };
  };
  const cancelPress = () => {
    clearTimeout(press.current?.t);
    press.current = null;
  };

  // Each list row's place in the focus order, after the quick actions.
  const order = items.map((it, k) => (it === "separator" ? -1 : q + items.slice(0, k).filter((x) => x !== "separator").length));

  return (
    <>
      <div
        ref={target}
        tabIndex={disabled ? undefined : 0}
        aria-haspopup="menu"
        aria-expanded={!!at && !closing}
        aria-controls={at ? `${uid}-menu` : undefined}
        onContextMenu={(e) => {
          e.preventDefault();
          cancelPress();
          open(e.clientX, e.clientY);
        }}
        onKeyDown={(e) => {
          if ((e.shiftKey && e.key === "F10") || e.key === "ContextMenu") {
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            open(r.left + Math.min(24, r.width / 2), r.top + Math.min(24, r.height / 2));
          }
        }}
        onPointerDown={onTargetDown}
        onPointerMove={(e) => {
          if (press.current && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > 10) cancelPress();
        }}
        onPointerUp={cancelPress}
        onPointerCancel={cancelPress}
        className={cx("outline-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-brand/50", className)}
      >
        {children}
      </div>
      {at &&
        createPortal(
          <div
            ref={panel}
            id={`${uid}-menu`}
            role="menu"
            aria-label={label}
            onKeyDown={onKey}
            onAnimationEnd={() => {
              if (closing) {
                setAt(null);
                setClosing(false);
                setHint(null);
              }
            }}
            className={cx(
              "aui167 fixed z-[80] w-[248px] rounded-[12px] bg-paper p-1.5 text-ink",
              "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]",
              !place && "invisible",
              place && (closing ? "animate-[aui167-out_.12s_cubic-bezier(.16,1,.3,1)_both]" : "animate-[aui167-in_.2s_cubic-bezier(.16,1,.3,1)_both]"),
            )}
            style={place ? { left: place.left, top: place.top, transformOrigin: place.origin } : { left: 0, top: 0 }}
          >
            <style href="asta-aui167" precedence="asta">{KEYFRAMES}</style>
            {heading && <p className="truncate px-2 pb-2 pt-1 text-[12px] text-mute">{heading}</p>}
            <div role="group" aria-label="Quick actions" className="grid gap-0.5 rounded-[10px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" style={{ gridTemplateColumns: `repeat(${Math.max(1, q)}, minmax(0, 1fr))` }}>
              {quick.map((a, i) => (
                <button
                  key={a.id}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  type="button"
                  role={a.pressed === undefined ? "menuitem" : "menuitemcheckbox"}
                  tabIndex={-1}
                  aria-label={a.label}
                  aria-checked={a.pressed}
                  disabled={a.disabled}
                  onClick={() => pick(a.onSelect)}
                  onPointerEnter={() => setHint(a.label)}
                  onPointerLeave={() => setHint(null)}
                  onFocus={() => setHint(a.label)}
                  onBlur={() => setHint(null)}
                  className={cx(
                    "grid h-10 place-items-center rounded-[8px] text-ink-2 outline-none transition-[background-color,color,transform] duration-150 active:scale-95 [&_svg]:h-[17px] [&_svg]:w-[17px]",
                    "hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] focus-visible:bg-paper focus-visible:text-ink focus-visible:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] disabled:opacity-35",
                    a.pressed && "text-brand hover:text-brand focus-visible:text-brand",
                  )}
                >
                  {a.icon}
                </button>
              ))}
            </div>
            <p aria-hidden className="h-6 truncate px-2 pt-1 text-center text-[11.5px] text-mute">
              {hint ?? " "}
            </p>
            <div className="flex flex-col">
              {items.map((it, k) => {
                if (it === "separator") return <div key={`s${k}`} role="separator" className="mx-2 my-1 h-px bg-line" />;
                const idx = order[k];
                return (
                  <button
                    key={it.label}
                    ref={(el) => {
                      refs.current[idx] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    disabled={it.disabled}
                    aria-keyshortcuts={it.shortcut}
                    onClick={() => pick(it.onSelect)}
                    onPointerMove={(e) => e.currentTarget.focus({ preventScroll: true })}
                    className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2 text-left text-[13.5px] text-ink outline-none transition-[background-color] duration-100 focus:bg-paper-2 disabled:text-mute disabled:[&_svg]:text-mute [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 [&_svg]:text-mute focus:[&_svg]:text-ink"
                  >
                    {it.icon}
                    <span className="flex-1 truncate">{it.label}</span>
                    {it.shortcut && <kbd className="rounded-[5px] bg-paper-2 px-1.5 font-sans text-[11px] leading-[18px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{it.shortcut}</kbd>}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export default IconRowContextMenu;
