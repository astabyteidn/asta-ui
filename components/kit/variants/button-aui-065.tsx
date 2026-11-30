"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
.aui065-menu { transition: opacity .16s cubic-bezier(.16,1,.3,1), transform .16s cubic-bezier(.16,1,.3,1) }
.aui065-menu[data-open=false] { opacity: 0; transform: translateY(-4px) scale(.97); pointer-events: none; transition-duration: .12s }
@media (prefers-reduced-motion: reduce) { .aui065-menu, .aui065-chev { transition: opacity .12s } .aui065-menu[data-open=false] { transform: none } }
`;

export interface SplitItem {
  id: string;
  label: string;
  /** A short second line under the label. */
  hint?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export type SplitTone = "primary" | "dark" | "outline";

export interface SplitButtonProps {
  /** The main action's label. */
  children: ReactNode;
  icon?: ReactNode;
  items: SplitItem[];
  onAction?: () => void;
  onSelect?: (id: string) => void;
  tone?: SplitTone;
  /** Accessible name of the menu button. */
  menuLabel?: string;
  disabled?: boolean;
  className?: string;
}

const SHELL: Record<SplitTone, string> = {
  primary:
    "text-on-brand bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-brand)_78%,white)_0%,var(--color-brand)_55%,color-mix(in_srgb,var(--color-brand)_86%,black)_100%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_0_0_1px_color-mix(in_srgb,var(--color-brand)_78%,black),0_2px_4px_-1px_color-mix(in_srgb,var(--color-brand)_45%,transparent),0_6px_14px_-6px_color-mix(in_srgb,var(--color-brand)_50%,transparent)]",
  dark: "text-paper bg-[linear-gradient(180deg,color-mix(in_srgb,var(--color-ink)_72%,var(--color-paper))_0%,var(--color-ink)_60%)] shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_0_0_1px_var(--color-ink),0_2px_4px_-1px_rgb(0_0_0/0.35)]",
  outline:
    "text-ink bg-[linear-gradient(180deg,var(--color-paper)_0%,color-mix(in_srgb,var(--color-paper-2)_70%,var(--color-paper))_100%)] shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_13%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
};

const SEG =
  "inline-flex h-9 items-center gap-2 text-[13.5px] font-medium outline-none transition-[background-color,transform] duration-150 ease-[cubic-bezier(.16,1,.3,1)] hover:bg-[color-mix(in_srgb,currentColor_9%,transparent)] active:scale-[0.98] motion-reduce:active:scale-100 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand [&_svg]:size-4 [&_svg]:shrink-0";

/** One main action, with a menu of related actions behind the chevron on its right. */
export function SplitButton({ children, icon, items, onAction, onSelect, tone = "primary", menuLabel = "More options", disabled, className }: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const id = useId();

  const list = () => [...(menu.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]:not([disabled])") ?? [])];
  const focusAt = (i: number) => {
    const els = list();
    if (els.length) els[(i + els.length) % els.length].focus();
  };
  // The menu is inert until React commits the open state, so focus moves in an effect after it.
  const pending = useRef<number | null>(null);
  const show = (at = 0) => {
    pending.current = at;
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    if (pending.current !== null) {
      const els = [...(menu.current?.querySelectorAll<HTMLButtonElement>("[role=menuitem]:not([disabled])") ?? [])];
      if (els.length) els[(pending.current + els.length) % els.length].focus();
      pending.current = null;
    }
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const onMenuKey = (e: KeyboardEvent) => {
    const els = list();
    const i = els.indexOf(document.activeElement as HTMLButtonElement);
    const go = (n: number) => {
      e.preventDefault();
      focusAt(n);
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <div ref={root} className={cx("relative inline-flex", className)}>
      <style href="asta-button-aui-065" precedence="asta">
        {CSS}
      </style>
      <div className={cx("inline-flex rounded-[8px]", SHELL[tone], disabled && "opacity-50")}>
        <button type="button" disabled={disabled} onClick={onAction} className={cx(SEG, "rounded-l-[8px] pl-3.5 pr-3")}>
          {icon}
          {children}
        </button>
        <span aria-hidden className="my-2 w-px bg-current opacity-25" />
        <button
          ref={trigger}
          type="button"
          disabled={disabled}
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => (open ? close(false) : show())}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              show(e.key === "ArrowUp" ? -1 : 0);
            }
          }}
          className={cx(SEG, "rounded-r-[8px] px-2.5")}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("aui065-chev transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)]", open && "rotate-180")}>
            <path d="m4 6 4 4 4-4" />
          </svg>
        </button>
      </div>
      <div
        ref={menu}
        id={id}
        role="menu"
        aria-label={menuLabel}
        data-open={open}
        inert={!open}
        onKeyDown={onMenuKey}
        className="aui065-menu absolute right-0 top-[calc(100%+6px)] z-20 w-max min-w-[240px] max-w-[min(320px,90vw)] origin-top-right rounded-[10px] bg-paper p-1 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_12px_32px_-12px_rgb(0_0_0/0.3)]"
      >
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={it.disabled}
            onClick={() => {
              onSelect?.(it.id);
              close();
            }}
            className="flex w-full items-start gap-2.5 rounded-[7px] px-2.5 py-2 text-left outline-none transition-[background-color] duration-100 hover:bg-paper-2 focus-visible:bg-paper-2 disabled:opacity-50 [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-mute"
          >
            {it.icon}
            <span className="min-w-0">
              <span className="block text-[13.5px] font-medium text-ink">{it.label}</span>
              {it.hint && <span className="mt-0.5 block text-[12.5px] leading-snug text-mute">{it.hint}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default SplitButton;
