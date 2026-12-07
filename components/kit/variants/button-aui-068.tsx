"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
.aui068-tip { opacity: 0; transform: translate(-50%, 3px) scale(.97); transition: opacity .12s cubic-bezier(.16,1,.3,1), transform .16s cubic-bezier(.16,1,.3,1); pointer-events: none }
.aui068[data-warm=true] .aui068-btn:hover .aui068-tip, .aui068-btn:focus-visible .aui068-tip { opacity: 1; transform: translate(-50%, 0) }
@media (prefers-reduced-motion: reduce) { .aui068-tip { transform: translate(-50%, 0) !important } }
@media (hover: none) { .aui068-tip { display: none } }
`;

export interface ToolItem {
  id: string;
  /** Names the button and fills its tooltip. */
  label: string;
  icon: ReactNode;
  /** Shown in the tooltip and set as `aria-keyshortcuts`, e.g. "⌘B". */
  kbd?: string;
  /** A toggle keeps a pressed state. Plain items are one-off actions. */
  toggle?: boolean;
  disabled?: boolean;
}

export interface IconToolbarProps {
  /** Names the toolbar, e.g. "Formatting". */
  label: string;
  /** Items in groups, with a divider between groups. */
  groups: ToolItem[][];
  /** Ids of the pressed toggles. */
  pressed?: string[];
  defaultPressed?: string[];
  onPressedChange?: (pressed: string[]) => void;
  /** Called for every click, toggles included. */
  onAction?: (id: string) => void;
  className?: string;
}

/** Icon buttons in a toolbar. Tooltips show the name and shortcut, and arrow keys move between buttons. */
export function IconToolbar({ label, groups, pressed: pressedProp, defaultPressed = [], onPressedChange, onAction, className }: IconToolbarProps) {
  const [own, setOwn] = useState(defaultPressed);
  const pressed = pressedProp ?? own;
  const [active, setActive] = useState(0);
  // Tooltips wait a beat on the first hover, then show at once while the pointer stays on the bar.
  const [warm, setWarm] = useState(false);
  const warmTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bar = useRef<HTMLDivElement>(null);
  const flat = groups.flat();

  useEffect(() => () => clearTimeout(warmTimer.current), []);

  const buttons = () => [...(bar.current?.querySelectorAll<HTMLButtonElement>(".aui068-btn") ?? [])];
  const move = (to: number, dir: 1 | -1) => {
    const els = buttons();
    let i = (to + els.length) % els.length;
    // Skip disabled buttons in the direction of travel.
    for (let n = 0; n < els.length && els[i].disabled; n++) i = (i + dir + els.length) % els.length;
    setActive(i);
    els[i]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const keys: Record<string, [number, 1 | -1]> = { ArrowRight: [active + 1, 1], ArrowLeft: [active - 1, -1], Home: [0, 1], End: [flat.length - 1, -1] };
    if (!(e.key in keys)) return;
    e.preventDefault();
    move(...keys[e.key]);
  };

  const click = (it: ToolItem) => {
    if (it.toggle) {
      const next = pressed.includes(it.id) ? pressed.filter((p) => p !== it.id) : [...pressed, it.id];
      if (pressedProp === undefined) setOwn(next);
      onPressedChange?.(next);
    }
    onAction?.(it.id);
  };

  // Where each group starts in the flat list, for roving focus.
  const starts = groups.map((_, gi) => groups.slice(0, gi).reduce((n, g) => n + g.length, 0));
  return (
    <div
      ref={bar}
      role="toolbar"
      aria-label={label}
      data-warm={warm}
      onKeyDown={onKey}
      onPointerEnter={() => {
        clearTimeout(warmTimer.current);
        warmTimer.current = setTimeout(() => setWarm(true), 400);
      }}
      onPointerLeave={() => {
        clearTimeout(warmTimer.current);
        setWarm(false);
      }}
      className={cx(
        "aui068 inline-flex max-w-full flex-wrap items-center gap-0.5 rounded-[10px] bg-[linear-gradient(180deg,var(--color-paper)_0%,color-mix(in_srgb,var(--color-paper-2)_70%,var(--color-paper))_100%)] p-1 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_4px_10px_-6px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]",
        className,
      )}
    >
      <style href="asta-button-aui-068" precedence="asta">
        {CSS}
      </style>
      {groups.map((g, gi) => (
        <div key={gi} className="contents">
          {gi > 0 && <span aria-hidden className="mx-1 h-5 w-px bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]" />}
          {g.map((it, k) => {
            const i = starts[gi] + k;
            const on = it.toggle ? pressed.includes(it.id) : undefined;
            return (
              <button
                key={it.id}
                type="button"
                aria-label={it.label}
                aria-pressed={on}
                aria-keyshortcuts={it.kbd?.replace("⌘", "Meta+").replace("⇧", "Shift+")}
                disabled={it.disabled}
                tabIndex={i === active ? 0 : -1}
                onFocus={() => setActive(i)}
                onClick={() => click(it)}
                className="aui068-btn relative grid size-8 place-items-center rounded-[7px] text-ink-2 outline-none transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(.16,1,.3,1)] hover:bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:text-ink active:scale-[0.94] motion-reduce:active:scale-100 aria-pressed:bg-ink aria-pressed:text-paper aria-pressed:shadow-[inset_0_1px_0_rgb(255_255_255/0.16)] disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand max-sm:size-10 [&>svg]:size-4"
              >
                {it.icon}
                <span role="tooltip" className="aui068-tip absolute bottom-[calc(100%+8px)] left-1/2 z-20 flex items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-ink px-2 py-1 text-[12px] font-medium text-paper shadow-[0_6px_16px_-6px_rgb(0_0_0/0.4)]">
                  {it.label}
                  {it.kbd && <kbd className="font-sans text-[11px] text-paper/60">{it.kbd}</kbd>}
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default IconToolbar;
