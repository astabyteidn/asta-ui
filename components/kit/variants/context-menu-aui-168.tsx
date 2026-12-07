"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui168-in { from { opacity: 0; transform: scale(.96) } }
@keyframes aui168-out { to { opacity: 0; transform: scale(.98) } }
@media (prefers-reduced-motion: reduce) { .aui168 { animation-duration: 1ms !important } .aui168 * { transition: none !important } }`;

export interface SearchMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Muted text on the right, e.g. a shortcut or a count. */
  hint?: string;
  /** Extra words that should find it, e.g. "delete remove" for Trash. */
  keywords?: string;
  /** Shows a tick. Use it in "check" and "radio" groups. */
  checked?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface SearchMenuGroup {
  label: string;
  items: SearchMenuItem[];
  /** "check" toggles stay open after a pick, so several can be set. Default "action". */
  type?: "action" | "check" | "radio";
}

export interface SearchContextMenuProps {
  groups: SearchMenuGroup[];
  /** The area that listens for right-click, long-press and Shift+F10. */
  children: ReactNode;
  /** A line above the search, e.g. the task title. */
  heading?: ReactNode;
  placeholder?: string;
  /** Accessible name of the menu. */
  label?: string;
  disabled?: boolean;
  /** Long-press time on touch, in ms. */
  longPress?: number;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

const PAD = 8;

function Mark({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="rounded-[3px] bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] font-medium text-ink">{text.slice(i, i + q.length)}</span>
      {text.slice(i + q.length)}
    </>
  );
}

/**
 * A right-click menu you can type into. It opens with the cursor in a search field, so a long menu (status,
 * assignee, labels, moves) narrows to one row in a few keys. Arrows move, Enter picks, Escape clears the
 * search and then closes. Toggle groups stay open so several labels can be set at once.
 */
export function SearchContextMenu({ groups, children, heading, placeholder = "Type to filter actions", label = "Actions", disabled, longPress = 500, onOpenChange, className }: SearchContextMenuProps) {
  const uid = useId();
  const target = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listEl = useRef<HTMLDivElement>(null);
  const press = useRef<{ t: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number; origin: string } | null>(null);
  const [closing, setClosing] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const q = query.trim().toLowerCase();
  const shown = groups
    .map((g) => ({ ...g, items: g.items.filter((it) => !q || `${it.label} ${it.keywords ?? ""} ${g.label}`.toLowerCase().includes(q)) }))
    .filter((g) => g.items.length);
  const flat = shown.flatMap((g) => g.items.map((it) => ({ it, type: g.type ?? "action" })));
  const cur = Math.min(active, Math.max(0, flat.length - 1));

  const open = (x: number, y: number) => {
    if (disabled) return;
    setClosing(false);
    setPlace(null);
    setQuery("");
    setActive(0);
    setAt({ x, y });
    onOpenChange?.(true);
  };

  const close = (refocus: boolean) => {
    if (!at || closing) return;
    setClosing(true);
    onOpenChange?.(false);
    if (refocus) target.current?.focus({ preventScroll: true });
  };

  // Place it before paint. Flip left or up near an edge. The height is kept for the open menu, so the panel
  // doesn't jump while the list filters down.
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
    if (place && !closing) input.current?.focus({ preventScroll: true });
  }, [place, closing]);

  useEffect(() => {
    listEl.current?.querySelector(`[data-i="${cur}"]`)?.scrollIntoView({ block: "nearest" });
  }, [cur, query]);

  useEffect(() => {
    if (!at || closing) return;
    const down = (e: Event) => {
      if (!panel.current?.contains(e.target as Node)) close(false);
    };
    const away = (e: Event) => {
      if (e.type === "scroll" && panel.current?.contains(e.target as Node)) return;
      close(false);
    };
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

  const choose = (i: number) => {
    const row = flat[i];
    if (!row || row.it.disabled) return;
    if (row.type !== "check") close(true);
    row.it.onSelect?.();
  };

  const step = (from: number, dir: 1 | -1) => {
    for (let n = 1; n <= flat.length; n++) {
      const i = (((from + dir * n) % flat.length) + flat.length) % flat.length;
      if (!flat[i].it.disabled) return i;
    }
    return from;
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (flat.length) setActive(step(cur, e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(cur);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (query) {
        setQuery("");
        setActive(0);
      } else close(true);
    } else if (e.key === "Tab") {
      e.preventDefault();
      close(true);
    }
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

  const optId = (i: number) => `${uid}-o${i}`;
  // Where each visible group starts in the flat list.
  const starts = shown.map((_, gi) => shown.slice(0, gi).reduce((a, g) => a + g.items.length, 0));

  return (
    <>
      <div
        ref={target}
        tabIndex={disabled ? undefined : 0}
        aria-haspopup="dialog"
        aria-expanded={!!at && !closing}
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
            role="dialog"
            aria-label={label}
            onAnimationEnd={() => {
              if (closing) {
                setAt(null);
                setClosing(false);
              }
            }}
            className={cx(
              "aui168 fixed z-[80] flex w-[272px] flex-col overflow-hidden rounded-[12px] bg-paper text-ink",
              "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]",
              !place && "invisible",
              place && (closing ? "animate-[aui168-out_.12s_cubic-bezier(.16,1,.3,1)_both]" : "animate-[aui168-in_.18s_cubic-bezier(.16,1,.3,1)_both]"),
            )}
            style={place ? { left: place.left, top: place.top, transformOrigin: place.origin } : { left: 0, top: 0 }}
          >
            <style href="asta-aui168" precedence="asta">{KEYFRAMES}</style>
            {heading && <p className="truncate px-3.5 pt-3 text-[12px] text-mute">{heading}</p>}
            <div className="flex items-center gap-2 border-b border-line px-3.5">
              <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="10.75" cy="10.75" r="6.75" />
                <path d="m15.75 15.75 4.75 4.75" />
              </svg>
              <input
                ref={input}
                type="text"
                role="combobox"
                aria-label={`Filter ${label.toLowerCase()}`}
                aria-expanded="true"
                aria-controls={`${uid}-list`}
                aria-autocomplete="list"
                aria-activedescendant={flat.length ? optId(cur) : undefined}
                autoComplete="off"
                spellCheck={false}
                placeholder={placeholder}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={onKey}
                className="h-11 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-mute sm:text-[13.5px]"
              />
              {query && <kbd className="shrink-0 rounded-[5px] bg-paper px-1.5 font-sans text-[11px] leading-[18px] text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">Esc</kbd>}
            </div>
            <div ref={listEl} id={`${uid}-list`} role="listbox" aria-label={label} className="max-h-[288px] overflow-y-auto overscroll-contain p-1.5">
              {flat.length === 0 && (
                <p className="px-2 py-6 text-center text-[13px] text-mute">
                  Nothing matches “{query.trim()}”. Try another word.
                </p>
              )}
              {shown.map((g, gi) => (
                <div key={g.label} role="group" aria-label={g.label} className="pb-1 last:pb-0">
                  <p aria-hidden className="px-2 pb-1 pt-2.5 text-[11.5px] text-mute first:pt-1">
                    {g.label}
                  </p>
                  {g.items.map((it, k) => {
                    const i = starts[gi] + k;
                    const on = i === cur;
                    const kind = g.type ?? "action";
                    return (
                      <div
                        key={it.id}
                        id={optId(i)}
                        data-i={i}
                        role="option"
                        aria-selected={on}
                        aria-disabled={it.disabled || undefined}
                        aria-checked={kind === "action" ? undefined : !!it.checked}
                        onPointerMove={() => !it.disabled && i !== cur && setActive(i)}
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => choose(i)}
                        className={cx(
                          "group/o flex h-9 cursor-default select-none items-center gap-2.5 rounded-[8px] px-2 text-[13.5px] transition-[background-color,color] duration-100 [&_svg]:shrink-0",
                          on && "bg-paper-2 text-ink",
                          it.disabled ? "text-mute" : !on && "text-ink-2",
                        )}
                      >
                        {it.icon && <span className={cx("flex h-4 w-4 items-center justify-center [&_svg]:h-4 [&_svg]:w-4", on ? "text-ink" : "text-mute")}>{it.icon}</span>}
                        <span className="flex-1 truncate">
                          <Mark text={it.label} q={q} />
                        </span>
                        {it.hint && <span className="text-[12px] tabular-nums text-mute">{it.hint}</span>}
                        {kind !== "action" && (
                          <span className={cx("grid h-4 w-4 place-items-center text-brand transition-[opacity,transform] duration-150", it.checked ? "opacity-100" : "scale-90 opacity-0")}>
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                              <path d="m4 12 5.5 5.5L20 7" />
                            </svg>
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            <p className="flex items-center justify-between gap-2 border-t border-line bg-[color-mix(in_srgb,var(--color-paper-2)_50%,var(--color-paper))] px-3.5 py-2 text-[11.5px] text-mute">
              <span className="inline-flex items-center gap-1">
                <kbd className="rounded-[4px] bg-paper px-1 font-sans leading-[16px] shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">↑↓</kbd> move
                <kbd className="ml-1.5 rounded-[4px] bg-paper px-1 font-sans leading-[16px] shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">↵</kbd> pick
              </span>
              <span className="tabular-nums">{flat.length} shown</span>
            </p>
          </div>,
          document.body,
        )}
    </>
  );
}

export default SearchContextMenu;
