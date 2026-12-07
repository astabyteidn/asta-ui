"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui120-in { from { opacity: 0; transform: translateY(-4px) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui120-pop { animation-duration: 1ms !important } }
`;

export interface LabelColor {
  /** Name shown in the menu and read to screen readers. */
  name: string;
  /** Hex colour, e.g. "#2f54eb". */
  value: string;
}

export interface LabelColorPickerProps {
  /** The label's text, shown as a chip in the trigger. */
  label?: string;
  /** Picked colour hex (controlled). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string, color: LabelColor) => void;
  colors?: LabelColor[];
  /** Which edge of the trigger the menu lines up with. */
  align?: "start" | "end";
  disabled?: boolean;
  className?: string;
}

export const LABEL_COLORS: LabelColor[] = [
  { name: "Grey", value: "#71717a" },
  { name: "Graphite", value: "#3f3f46" },
  { name: "Blue", value: "#2f54eb" },
  { name: "Sky", value: "#3b82c4" },
  { name: "Indigo", value: "#5b5bd6" },
  { name: "Violet", value: "#7c5cd6" },
  { name: "Plum", value: "#9b4f96" },
  { name: "Slate", value: "#52607a" },
];

/** A label chip tinted with its colour: a soft fill, a dot and readable text. */
export function LabelChip({ label, color, className }: { label: string; color: string; className?: string }) {
  return (
    <span
      className={cx("inline-flex h-6 max-w-full items-center gap-1.5 rounded-[6px] px-2 text-[12.5px] font-medium", className)}
      style={{
        backgroundColor: `color-mix(in srgb, ${color} 13%, var(--color-paper))`,
        color: `color-mix(in srgb, ${color} 70%, var(--color-ink))`,
        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${color} 24%, transparent)`,
      }}
    >
      <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
      <span className="truncate">{label}</span>
    </span>
  );
}

/**
 * aui-120 · Recolour a label from a short list of named colours. The chip is the trigger, the menu names every
 * colour so it never relies on hue alone, and it works fully from the keyboard: arrows, Home, End, Enter, Esc.
 */
export function LabelColorPicker({ label = "Design", value, defaultValue, onValueChange, colors = LABEL_COLORS, align = "start", disabled, className }: LabelColorPickerProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue ?? colors[2]?.value ?? "#2f54eb");
  const picked = (value ?? inner).toLowerCase();
  const pickedColor = colors.find((c) => c.value.toLowerCase() === picked);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const show = () => {
    setActive(Math.max(0, colors.findIndex((c) => c.value.toLowerCase() === picked)));
    setOpen(true);
  };
  const hide = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const choose = (c: LabelColor) => {
    if (value === undefined) setInner(c.value);
    onValueChange?.(c.value.toLowerCase(), c);
    hide();
  };

  useEffect(() => {
    if (!open) return;
    list.current?.focus();
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const onListKey = (e: KeyboardEvent) => {
    const n = colors.length;
    const cols = 2;
    const moves: Record<string, number> = { ArrowDown: active + cols, ArrowUp: active - cols, ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 };
    if (e.key in moves) {
      e.preventDefault();
      setActive(Math.min(n - 1, Math.max(0, moves[e.key])));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(colors[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      hide();
    } else if (e.key === "Tab") {
      hide(false);
    }
  };

  return (
    <div ref={wrap} className={cx("relative inline-block", className)}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${label} label colour: ${pickedColor?.name ?? picked}. Change colour`}
        onClick={() => (open ? hide() : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            show();
          }
        }}
        className="group inline-flex items-center gap-1 rounded-[8px] p-0.5 pr-1 outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-45 aria-expanded:bg-paper-2"
      >
        <LabelChip label={label} color={picked} />
        <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="size-3.5 text-mute transition-transform duration-200 group-aria-expanded:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className={cx(
            "aui120-pop absolute top-[calc(100%+6px)] z-30 w-[244px] rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]",
            align === "end" ? "right-0 origin-top-right" : "left-0 origin-top-left",
          )}
          style={{ animation: "aui120-in .18s cubic-bezier(.16,1,.3,1) both" }}
        >
          <style href="asta-color-picker-aui-120" precedence="asta">
            {CSS}
          </style>
          <p className="px-2 pb-2 pt-1.5 text-[12px] font-medium text-mute" id={`${id}-cap`}>
            Colour for “{label}”
          </p>
          <ul
            ref={list}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={`${id}-cap`}
            aria-activedescendant={`${id}-o${active}`}
            onKeyDown={onListKey}
            className="grid grid-cols-2 gap-0.5 rounded-[8px] outline-none"
          >
            {colors.map((c, i) => {
              const sel = c.value.toLowerCase() === picked;
              return (
                <li
                  key={c.value}
                  id={`${id}-o${i}`}
                  role="option"
                  aria-selected={sel}
                  onPointerMove={() => setActive(i)}
                  onClick={() => choose(c)}
                  className={cx(
                    "flex h-9 cursor-pointer items-center gap-2.5 rounded-[8px] px-2 text-[13px] tracking-[-0.005em] transition-[background-color,color] duration-100",
                    i === active ? "bg-paper-2 text-ink" : "text-ink-2",
                    sel && "font-medium text-ink",
                  )}
                >
                  <span aria-hidden className={cx("size-3.5 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]", sel && "shadow-[0_0_0_2px_var(--color-paper),0_0_0_3.5px_currentColor]")} style={{ backgroundColor: c.value, color: c.value }} />
                  <span className="flex-1 truncate">{c.name}</span>
                  {sel && (
                    <svg viewBox="0 0 24 24" className="size-3.5 text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m4 12 5.5 5.5L20 7" />
                    </svg>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export default LabelColorPicker;
