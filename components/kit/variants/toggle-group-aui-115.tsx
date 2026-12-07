"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

/** 0 is Monday, 6 is Sunday. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface WeekdayToggleProps {
  value?: Weekday[];
  defaultValue?: Weekday[];
  onChange?: (days: Weekday[]) => void;
  /** Visible label above the days. */
  label?: string;
  /** Show the Weekdays / Weekends / Every day shortcuts. */
  presets?: boolean;
  /** Ask for at least one day. The hint shows once someone clears the last day. */
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

const SHORT = ["M", "T", "W", "T", "F", "S", "S"];
const NAME = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const ABBR = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4];
const WEEKENDS: Weekday[] = [5, 6];
const ALL: Weekday[] = [0, 1, 2, 3, 4, 5, 6];
const same = (a: Weekday[], b: Weekday[]) => a.length === b.length && b.every((d) => a.includes(d));

/** "Every weekday", "Mon, Wed and Fri", and so on. */
export function describeWeekdays(days: Weekday[]) {
  const d = [...days].sort((a, b) => a - b);
  if (!d.length) return "Doesn't repeat";
  if (same(d, ALL)) return "Every day";
  if (same(d, WEEKDAYS)) return "Every weekday";
  if (same(d, WEEKENDS)) return "Every weekend";
  if (d.length === 1) return `Every ${NAME[d[0]]}`;
  const names = d.map((x) => ABBR[x]);
  return `Every ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * aui-115 · A weekday picker for repeating schedules. Signature: seven round day keys that press on and off, presets
 * that light up when the pick matches them, and a plain sentence that says what will repeat.
 */
export function WeekdayToggle({ value, defaultValue = WEEKDAYS, onChange, label = "Repeat on", presets = true, required, disabled, className }: WeekdayToggleProps) {
  const id = useId();
  const [inner, setInner] = useState<Weekday[]>(defaultValue);
  const [touched, setTouched] = useState(false);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusDay, setFocusDay] = useState(0);
  const days = value ?? inner;
  const set = (next: Weekday[]) => {
    const sorted = [...next].sort((a, b) => a - b) as Weekday[];
    if (value === undefined) setInner(sorted);
    onChange?.(sorted);
  };
  const toggle = (d: Weekday) => {
    setTouched(true);
    set(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]);
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? 6 : null;
    if (n === null) return;
    e.preventDefault();
    const next = (n + 7) % 7;
    setFocusDay(next);
    refs.current[next]?.focus();
  };
  const invalid = required && touched && !days.length;
  const PRESETS: [string, Weekday[]][] = [
    ["Weekdays", WEEKDAYS],
    ["Weekends", WEEKENDS],
    ["Every day", ALL],
  ];

  return (
    <div className={cx("flex w-full max-w-[380px] flex-col gap-2.5", disabled && "opacity-50", className)}>
      <span id={`${id}-l`} className="text-[12px] font-medium text-ink-2">
        {label}
      </span>
      <div role="toolbar" aria-labelledby={`${id}-l`} aria-describedby={`${id}-s`} className="flex justify-between gap-1 rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {ALL.map((d, i) => {
          const on = days.includes(d);
          return (
            <button
              key={d}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              aria-pressed={on}
              aria-label={NAME[d]}
              title={NAME[d]}
              disabled={disabled}
              tabIndex={i === focusDay ? 0 : -1}
              onFocus={() => setFocusDay(i)}
              onClick={() => toggle(d)}
              onKeyDown={(e) => onKey(e, i)}
              className={cx(
                "relative grid aspect-square w-full max-w-11 place-items-center rounded-full text-[13px] font-medium transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[.94]",
                on
                  ? "bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.22),0_1px_2px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]"
                  : cx("hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]", d >= 5 ? "text-mute" : "text-ink-2"),
                FOCUS,
              )}
              style={{ transitionTimingFunction: EASE }}
            >
              {SHORT[d]}
            </button>
          );
        })}
      </div>
      <p id={`${id}-s`} aria-live="polite" className={cx("min-h-5 text-[13px] tracking-[-0.005em]", invalid ? "font-medium text-ink" : "text-ink-2")}>
        {invalid ? (
          <span className="flex items-center gap-1.5">
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5" />
              <path d="M12 16.25h.01" />
            </svg>
            Pick at least one day.
          </span>
        ) : (
          describeWeekdays(days)
        )}
      </p>
      {presets && (
        <div className="flex w-fit max-w-full flex-wrap gap-0.5 rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" role="group" aria-label="Quick picks">
          {PRESETS.map(([name, set_]) => {
            const on = same(days, set_);
            return (
              <button
                key={name}
                type="button"
                disabled={disabled}
                aria-pressed={on}
                onClick={() => {
                  setTouched(true);
                  set(set_);
                }}
                className={cx(
                  "h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium tracking-[-0.01em] transition-[background-color,color,box-shadow] duration-150",
                  on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] text-ink" : "text-mute hover:text-ink",
                  FOCUS,
                )}
              >
                {name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default WeekdayToggle;
