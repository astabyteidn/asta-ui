"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui137-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui137-bar { from { opacity: 0; transform: scaleY(.4) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui137 * { animation: none !important } }
`;

export interface SideTab {
  value: string;
  label: string;
  /** One line under the label, hidden on phones. */
  description?: string;
  /** A 16px icon. */
  icon?: ReactNode;
  /** A short tag on the right, e.g. a count or "Action needed". */
  badge?: string;
  /** Show the badge as something to act on (dark), not just a count. */
  urgent?: boolean;
  disabled?: boolean;
  content: ReactNode;
}

export interface VerticalTabsProps {
  tabs: SideTab[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name of the tab list, e.g. "Workspace settings". */
  label: string;
  /** A heading over the list. */
  title?: ReactNode;
  className?: string;
}

/**
 * aui-137 · Tabs down the side of a settings page. Each tab has an icon, a one-line description and an optional
 * badge, and a short bar marks the current one. ↑ ↓ (and ← → on phones, where the list turns into a scrolling
 * row) move between tabs, Home and End jump to the ends, and disabled tabs are skipped.
 */
export function VerticalTabs({ tabs, value, defaultValue, onChange, label, title, className }: VerticalTabsProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue ?? tabs.find((t) => !t.disabled)?.value);
  const current = value ?? inner;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = tabs.find((t) => t.value === current) ?? tabs[0];

  const pick = (v: string) => {
    if (value === undefined) setInner(v);
    onChange?.(v);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.value === current);
    const live = tabs.map((t, j) => (t.disabled ? -1 : j)).filter((j) => j >= 0);
    const pos = live.indexOf(i);
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = live[(pos + 1) % live.length];
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = live[(pos - 1 + live.length) % live.length];
    else if (e.key === "Home") next = live[0];
    else if (e.key === "End") next = live[live.length - 1];
    if (next < 0) return;
    e.preventDefault();
    pick(tabs[next].value);
    const el = refs.current[next];
    el?.focus();
    el?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <div className={cx("aui137 flex w-full flex-col gap-4 sm:flex-row sm:gap-6", className)}>
      <style href="asta-aui137" precedence="asta">{CSS}</style>
      <div className="shrink-0 sm:w-[232px]">
        {title && <div className="mb-2 hidden px-3 text-[12px] font-medium text-mute sm:block">{title}</div>}
        <div
          role="tablist"
          aria-label={label}
          aria-orientation="vertical"
          onKeyDown={onKey}
          className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-col sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {tabs.map((t, i) => {
            const on = t.value === active.value;
            return (
              <button
                key={t.value}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`${uid}-t-${t.value}`}
                aria-selected={on}
                aria-controls={`${uid}-p-${t.value}`}
                tabIndex={on ? 0 : -1}
                disabled={t.disabled}
                onClick={() => pick(t.value)}
                className={cx(
                  "group/vt relative flex shrink-0 items-center gap-2.5 rounded-[9px] px-3 py-2 text-left outline-none transition-[background-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:cursor-not-allowed disabled:opacity-45 sm:items-start sm:py-2.5",
                  on ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-ink-2 hover:bg-paper/60 hover:text-ink",
                )}
              >
                {on && <span aria-hidden className="absolute -left-[5px] top-2.5 bottom-2.5 hidden w-[3px] origin-center rounded-full bg-brand animate-[aui137-bar_.35s_cubic-bezier(.16,1,.3,1)_both] sm:block" />}
                {t.icon && <span className={cx("flex size-4 shrink-0 sm:mt-[1px] [&_svg]:size-4", on ? "text-ink" : "text-mute")}>{t.icon}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block whitespace-nowrap text-[13.5px] font-medium tracking-[-0.005em]">{t.label}</span>
                  {t.description && <span className="mt-0.5 hidden text-[12px] leading-snug text-mute sm:block">{t.description}</span>}
                </span>
                {t.badge && (
                  <span
                    className={cx(
                      "shrink-0 whitespace-nowrap rounded-[6px] px-1.5 text-[11.5px] font-medium leading-[18px] tabular-nums sm:mt-[1px]",
                      t.urgent ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                    )}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {tabs.map((t) =>
        t.value === active.value ? (
          <div
            key={t.value}
            role="tabpanel"
            id={`${uid}-p-${t.value}`}
            aria-labelledby={`${uid}-t-${t.value}`}
            tabIndex={0}
            className="min-w-0 flex-1 rounded-[12px] outline-none animate-[aui137-in_.4s_cubic-bezier(.16,1,.3,1)_both] focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            {t.content}
          </div>
        ) : null,
      )}
    </div>
  );
}

export default VerticalTabs;
