"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// A soft spring for the thumb: it lands a hair past the tool and settles.
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938,1.077 20.4%,1.121 22.5%,1.149 25.5%,1.163,1.154 34.6%,1.017 52.2%,.993 62.5%,.998 85%,1)";
const KEYFRAMES = "@keyframes asta-dock-pop { 40% { transform: scale(.82) } }";

export interface DockTool {
  id: string;
  label: string;
  icon: ReactNode;
  /** A single key such as "V" or "R". Shown in the tooltip, and pressed anywhere to pick the tool when `hotkeys` is on. */
  shortcut?: string;
  disabled?: boolean;
}

export interface ToolDockProps {
  /** Tools in order. Put the string "separator" between groups. */
  tools: (DockTool | "separator")[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Pick a tool by pressing its shortcut, unless the user is typing in a field. Default true. */
  hotkeys?: boolean;
  /** Where the tooltips open. */
  tooltip?: "top" | "bottom";
  label?: string;
  className?: string;
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/**
 * The floating tool bar of a design editor. A highlight springs to the active tool, each tool shows its name and
 * shortcut on hover, ← → move between tools, and single-key shortcuts work from anywhere on the page.
 */
export function ToolDock({ tools, value, defaultValue, onChange, hotkeys = true, tooltip = "top", label = "Tools", className }: ToolDockProps) {
  const list = tools.filter((t): t is DockTool => t !== "separator");
  const [inner, setInner] = useState(defaultValue ?? list[0]?.id);
  const current = value ?? inner;
  const [hover, setHover] = useState<string | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const box = useRef<HTMLDivElement>(null);

  const pick = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };
  const pickRef = useRef(pick);
  useLayoutEffect(() => {
    pickRef.current = pick;
  });

  // Measure the active button once per change or resize, never per frame.
  useLayoutEffect(() => {
    const measure = () => {
      // The button sits in a positioned wrapper (for its tooltip), so measure the wrapper against the bar.
      const el = current ? refs.current.get(current)?.parentElement : null;
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    // ResizeObserver reports once right after layout, so there is no layout read while the page mounts.
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [current]);

  useEffect(() => {
    if (!hotkeys) return;
    const keys = new Map(list.filter((t) => t.shortcut && !t.disabled).map((t) => [t.shortcut!.toLowerCase(), t.id]));
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
      const id = keys.get(e.key.toLowerCase());
      if (id) pickRef.current(id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkeys, list.map((t) => `${t.id}:${t.shortcut}:${t.disabled}`).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const enabled = list.filter((t) => !t.disabled);
    const i = enabled.findIndex((t) => t.id === (document.activeElement as HTMLElement | null)?.dataset.tool);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % enabled.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    refs.current.get(enabled[next].id)?.focus();
  };

  return (
    <div
      ref={box}
      role="toolbar"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cx(
        "relative inline-flex items-center gap-0.5 rounded-[12px] bg-paper p-1",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_16px_40px_-14px_rgb(0_0_0/0.4),0_2px_6px_-3px_rgb(0_0_0/0.15)]",
        className,
      )}
    >
      <style href="asta-tool-dock" precedence="asta">{KEYFRAMES}</style>
      {pill && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-0 top-1 h-[calc(100%-8px)] rounded-[8px] bg-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_4px_12px_-4px_color-mix(in_srgb,var(--color-brand)_60%,transparent)] motion-reduce:!transition-none"
          style={{ width: pill.w, transform: `translateX(${pill.x}px)`, transition: `transform .55s ${SPRING}` }}
        />
      )}
      {tools.map((t, i) =>
        t === "separator" ? (
          <span key={`sep-${i}`} aria-hidden className="mx-1 h-5 w-px bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]" />
        ) : (
          <span key={t.id} className="relative">
            <button
              ref={(el) => {
                if (el) refs.current.set(t.id, el);
                else refs.current.delete(t.id);
              }}
              type="button"
              data-tool={t.id}
              aria-label={t.label}
              aria-pressed={current === t.id}
              aria-keyshortcuts={t.shortcut}
              disabled={t.disabled}
              tabIndex={current === t.id ? 0 : -1}
              onClick={() => pick(t.id)}
              onPointerEnter={() => setHover(t.id)}
              onPointerLeave={() => setHover((h) => (h === t.id ? null : h))}
              onFocus={() => setHover(t.id)}
              onBlur={() => setHover((h) => (h === t.id ? null : h))}
              className={cx(
                "relative grid h-9 w-9 cursor-pointer place-items-center rounded-[8px] outline-none transition-[background-color,color,transform] duration-150 active:scale-90 [@media(pointer:coarse)]:h-11",
                "focus-visible:shadow-[0_0_0_2px_var(--color-paper),0_0_0_4px_var(--color-brand)] disabled:cursor-not-allowed disabled:opacity-35",
                current === t.id ? "text-on-brand" : "text-ink-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] hover:text-ink",
              )}
            >
              <span className={cx("h-[18px] w-[18px] [&>svg]:h-full [&>svg]:w-full", current === t.id && "animate-[asta-dock-pop_.3s_cubic-bezier(.16,1,.3,1)] motion-reduce:animate-none")}>{t.icon}</span>
            </button>
            <span
              role="tooltip"
              className={cx(
                "pointer-events-none absolute left-1/2 z-10 flex items-center gap-2 whitespace-nowrap rounded-[8px] bg-ink py-1 pl-2.5 text-[12.5px] font-medium text-paper",
                t.shortcut ? "pr-1" : "pr-2.5",
                "transition-[opacity,transform] duration-150 ease-[cubic-bezier(.16,1,.3,1)]",
                tooltip === "top" ? "bottom-full mb-2" : "top-full mt-2",
                hover === t.id ? "-translate-x-1/2 translate-y-0 opacity-100" : cx("-translate-x-1/2 opacity-0", tooltip === "top" ? "translate-y-1" : "-translate-y-1"),
              )}
            >
              {t.label}
              {t.shortcut && <kbd className="grid h-5 min-w-5 place-items-center rounded-[5px] bg-paper/15 px-1 font-sans text-[11.5px] font-medium">{t.shortcut}</kbd>}
            </span>
          </span>
        ),
      )}
    </div>
  );
}
