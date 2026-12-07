"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui177-fly { from { opacity: 0; transform: translateX(-6px) scale(.96) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui177 * { animation: none !important; transition-duration: 1ms !important } }
`;

export interface RailOption {
  id: string;
  label: string;
  icon: ReactNode;
  /** A single key, e.g. "R". Pressed anywhere it picks this tool. */
  shortcut?: string;
}

export interface RailTool extends RailOption {
  /** Related tools that share this slot, e.g. rectangle, ellipse and line. The slot shows the last one used. */
  options?: RailOption[];
}

export interface ToolRailProps {
  /** Tools from top to bottom. Put "separator" between groups. */
  tools: (RailTool | "separator")[];
  /** Id of the active tool (a plain tool or one of the options). */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Single-key shortcuts work anywhere on the page, unless the user is typing. Default true. */
  hotkeys?: boolean;
  label?: string;
  className?: string;
}

const typing = (el: EventTarget | null) => el instanceof HTMLElement && !!el.closest("input,textarea,select,[contenteditable=true],[contenteditable='']");

/**
 * aui-177 · A vertical tool rail for the left edge of an editor. Slots can hold a family of tools: the slot shows
 * the last one you used, and a small corner mark (or → on the keyboard) opens a flyout with the rest and their
 * shortcuts. ↑ ↓ move along the rail, names and keys show on hover, and single-key shortcuts work page-wide.
 */
export function ToolRail({ tools, value, defaultValue, onChange, hotkeys = true, label = "Tools", className }: ToolRailProps) {
  const slots = tools.filter((t): t is RailTool => t !== "separator");
  const [inner, setInner] = useState(defaultValue ?? slots[0]?.id);
  const current = value ?? inner;
  // Which option each family slot shows.
  const [choice, setChoice] = useState<Record<string, string>>(() => Object.fromEntries(slots.filter((s) => s.options?.length).map((s) => [s.id, s.options!.some((o) => o.id === current) ? current! : s.options![0].id])));
  const [fly, setFly] = useState<string | null>(null);
  const [focusIdx, setFocusIdx] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);

  const shown = (s: RailTool) => (s.options?.length ? s.options.find((o) => o.id === choice[s.id]) ?? s.options[0] : s);
  const slotOf = (id: string) => slots.find((s) => s.id === id || s.options?.some((o) => o.id === id));

  const pick = (id: string) => {
    const s = slotOf(id);
    if (s?.options?.length) setChoice((c) => ({ ...c, [s.id]: id }));
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  // Page-wide single-key shortcuts.
  useEffect(() => {
    if (!hotkeys) return;
    const all = slots.flatMap((s) => (s.options?.length ? s.options : [s]));
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
      const hit = all.find((t) => t.shortcut?.toLowerCase() === e.key.toLowerCase());
      if (!hit) return;
      e.preventDefault();
      pick(hit.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Close the flyout on an outside press.
  useEffect(() => {
    if (!fly) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setFly(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [fly]);

  useEffect(() => {
    if (!fly) return;
    const s = slots.find((x) => x.id === fly);
    const i = Math.max(0, s?.options?.findIndex((o) => o.id === choice[fly]) ?? 0);
    items.current[i]?.focus();
    // Focus the picked item only when the flyout opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fly]);

  const closeFly = (focusSlot = true) => {
    const i = slots.findIndex((s) => s.id === fly);
    setFly(null);
    if (focusSlot) btns.current[i]?.focus();
  };

  const onRailKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (fly) return;
    const n = slots.length;
    let next = -1;
    if (e.key === "ArrowDown") next = (focusIdx + 1) % n;
    else if (e.key === "ArrowUp") next = (focusIdx - 1 + n) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "ArrowRight" && slots[focusIdx]?.options?.length) {
      e.preventDefault();
      return setFly(slots[focusIdx].id);
    }
    if (next < 0) return;
    e.preventDefault();
    setFocusIdx(next);
    btns.current[next]?.focus();
  };

  const onMenuKey = (s: RailTool) => (e: KeyboardEvent<HTMLDivElement>) => {
    const opts = s.options ?? [];
    const i = items.current.findIndex((el) => el === document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      items.current[(i + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length]?.focus();
    } else if (e.key === "Escape" || e.key === "ArrowLeft") {
      e.preventDefault();
      e.stopPropagation();
      closeFly();
    } else if (e.key === "Tab") closeFly(false);
  };

  return (
    <div
      ref={root}
      role="toolbar"
      aria-label={label}
      aria-orientation="vertical"
      onKeyDown={onRailKey}
      className={cx(
        "aui177 relative inline-flex w-12 flex-col items-center gap-0.5 p-1.5 rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui177" precedence="asta">{CSS}</style>
      {tools.map((t, k) => {
        if (t === "separator") return <span key={`sep-${k}`} aria-hidden className="my-1.5 h-px w-5 bg-line" />;
        const idx = slots.indexOf(t);
        const face = shown(t);
        const on = current === face.id || current === t.id || !!t.options?.some((o) => o.id === current);
        const open = fly === t.id;
        return (
          <div key={t.id} className="group/rt relative">
            <button
              ref={(el) => {
                btns.current[idx] = el;
              }}
              type="button"
              aria-pressed={on}
              aria-label={face.label}
              aria-keyshortcuts={face.shortcut}
              aria-haspopup={t.options?.length ? "menu" : undefined}
              aria-expanded={t.options?.length ? open : undefined}
              tabIndex={idx === focusIdx ? 0 : -1}
              onFocus={() => setFocusIdx(idx)}
              onClick={() => pick(face.id)}
              className={cx(
                "relative flex size-9 items-center justify-center rounded-[8px] outline-none transition-[background-color,color,transform] duration-150 active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 [&_svg]:size-[18px]",
                on
                  ? "bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.16),inset_0_0_0_1px_rgb(0_0_0/0.2),0_1px_2px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]"
                  : "text-mute hover:bg-paper-2/70 hover:text-ink",
              )}
            >
              {face.icon}
            </button>
            {t.options?.length ? (
              <button
                type="button"
                tabIndex={-1}
                aria-label={`More ${t.label.toLowerCase()} tools`}
                onClick={() => setFly(open ? null : t.id)}
                className="absolute bottom-0 right-0 flex size-3.5 items-end justify-end rounded-br-[8px] p-[2px] outline-none"
              >
                <svg viewBox="0 0 6 6" aria-hidden className={cx("size-[6px]", on ? "text-paper" : "text-mute")}>
                  <path d="M6 0v6H0z" fill="currentColor" />
                </svg>
              </button>
            ) : null}
            {!open && (
              <span
                role="presentation"
                className="pointer-events-none absolute left-full top-1/2 z-30 ml-2.5 flex -translate-x-1 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-[8px] bg-ink px-2 py-1 text-[12px] font-medium text-paper opacity-0 shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_8px_20px_-8px_color-mix(in_srgb,var(--color-ink)_45%,transparent)] transition-[opacity,transform] duration-150 group-hover/rt:translate-x-0 group-hover/rt:opacity-100 group-hover/rt:delay-300 group-has-[:focus-visible]/rt:translate-x-0 group-has-[:focus-visible]/rt:opacity-100"
              >
                {face.label}
                {face.shortcut && <kbd className="rounded-[4px] bg-[rgb(255_255_255/0.16)] px-1 font-sans text-[11px]">{face.shortcut}</kbd>}
                {t.options?.length ? <span className="text-[11px] font-normal opacity-70">→ more</span> : null}
              </span>
            )}
            {open && (
              <div
                role="menu"
                aria-label={`${t.label} tools`}
                onKeyDown={onMenuKey(t)}
                className="absolute left-full top-0 z-30 ml-2.5 w-56 origin-left rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)] animate-[aui177-fly_.2s_cubic-bezier(.16,1,.3,1)_both]"
              >
                {t.options!.map((o, j) => {
                  const sel = choice[t.id] === o.id;
                  return (
                    <button
                      key={o.id}
                      ref={(el) => {
                        items.current[j] = el;
                      }}
                      type="button"
                      role="menuitemradio"
                      aria-checked={sel}
                      tabIndex={-1}
                      onClick={() => {
                        pick(o.id);
                        closeFly();
                      }}
                      className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2 text-left text-[13px] text-ink-2 outline-none transition-[background-color] duration-100 hover:bg-paper-2/70 hover:text-ink focus-visible:bg-paper-2 focus-visible:text-ink aria-checked:text-ink [&_svg]:size-4"
                    >
                      <span className="flex w-4 justify-center text-brand">
                        {sel && (
                          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="m4 12 5.5 5.5L20 7" />
                          </svg>
                        )}
                      </span>
                      <span className="flex text-mute">{o.icon}</span>
                      <span className="flex-1">{o.label}</span>
                      {o.shortcut && <kbd className="min-w-5 rounded-[5px] bg-paper px-1.5 text-center font-sans text-[11px] leading-[18px] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">{o.shortcut}</kbd>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ToolRail;
