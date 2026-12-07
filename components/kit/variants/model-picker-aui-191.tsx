"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui191-in { from { opacity: 0; transform: translateY(3px) } to { opacity: 1; transform: none } }
.aui191-in { animation: aui191-in .3s ${EASE} both }
@media (prefers-reduced-motion: reduce) { .aui191-in { animation: none } .aui191 * { transition: none !important } }
`;

export interface ModelMode {
  id: string;
  /** What people pick, e.g. "Fast". */
  label: string;
  /** The model behind the mode, e.g. "Astra 3 Mini". */
  model: string;
  /** Credits one run costs. */
  credits: number;
  /** When to use it, a few words. */
  hint: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Why it's off, e.g. "Team plan". Shown in place of the hint. */
  disabledReason?: string;
}

export interface ModelModeSwitchProps {
  modes?: ModelMode[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string, mode: ModelMode) => void;
  /** Shows the model, cost and hint under the switch. */
  showDetail?: boolean;
  size?: "sm" | "md";
  label?: string;
  className?: string;
}

const i = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const MODES: ModelMode[] = [
  { id: "fast", label: "Fast", model: "Astra 3 Mini", credits: 1, hint: "Quick edits and short answers", icon: i("M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z") },
  { id: "balanced", label: "Balanced", model: "Astra 3", credits: 4, hint: "Most writing and analysis", icon: i("M8 2v12M3 5h10M4.5 5 2.5 9.5a2 2 0 0 0 4 0zM11.5 5l-2 4.5a2 2 0 0 0 4 0z") },
  { id: "deep", label: "Deep", model: "Astra 3 Pro", credits: 12, hint: "Long documents and hard reasoning", icon: i("M8 1.5a4.5 4.5 0 0 0-2.5 8.2V12h5V9.7A4.5 4.5 0 0 0 8 1.5ZM6 14.5h4") },
];

/**
 * A model choice as a three-way switch for a composer footer. People pick how much thinking they want (Fast,
 * Balanced, Deep), and the line under it names the model and what a run costs. The thumb slides between modes,
 * arrow keys move it, and a mode can be locked with the reason shown.
 */
export function ModelModeSwitch({ modes = MODES, value, defaultValue, onChange, showDetail = true, size = "md", label = "Mode", className }: ModelModeSwitchProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue ?? modes[1]?.id ?? modes[0]?.id);
  const current = value ?? inner;
  const index = Math.max(0, modes.findIndex((m) => m.id === current));
  const mode = modes[index];
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const pick = (k: number) => {
    const m = modes[k];
    if (!m || m.disabled) return;
    if (value === undefined) setInner(m.id);
    onChange?.(m.id, m);
  };

  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    let k = -1;
    if (dir) {
      k = index;
      for (let n = 0; n < modes.length; n++) {
        k = (k + dir + modes.length) % modes.length;
        if (!modes[k].disabled) break;
      }
    } else if (e.key === "Home") k = modes.findIndex((m) => !m.disabled);
    else if (e.key === "End") {
      for (let n = modes.length - 1; n >= 0; n--)
        if (!modes[n].disabled) {
          k = n;
          break;
        }
    }
    if (k < 0) return;
    e.preventDefault();
    pick(k);
    refs.current[k]?.focus();
  };

  const h = size === "sm" ? "h-8 text-[12.5px]" : "h-9 text-[13px]";

  return (
    <div className={cx("aui191 w-full", className)}>
      <style href="asta-aui191" precedence="asta">
        {CSS}
      </style>
      <div
        role="radiogroup"
        aria-label={label}
        aria-describedby={showDetail ? `${uid}-d` : undefined}
        onKeyDown={onKey}
        className="relative grid rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
        style={{ gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))` }}
      >
        {/* The thumb. Every segment is the same width, so a translate by its own width lands on the next one. */}
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-[3px] left-[3px] top-[3px] rounded-[7px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] transition-transform duration-[380ms]"
          style={{ width: `calc((100% - 6px) / ${modes.length})`, transform: `translateX(${index * 100}%)`, transitionTimingFunction: EASE }}
        />
        {modes.map((m, k) => {
          const on = k === index;
          return (
            <button
              key={m.id}
              ref={(el) => {
                refs.current[k] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-disabled={m.disabled || undefined}
              tabIndex={on ? 0 : -1}
              onClick={() => pick(k)}
              title={m.disabled ? m.disabledReason : undefined}
              className={cx(
                "relative z-[1] flex min-w-0 items-center justify-center gap-1.5 rounded-[7px] px-2 font-medium outline-none transition-[color,opacity] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 [&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:shrink-0",
                h,
                on ? "text-ink" : "text-mute hover:text-ink",
                m.disabled && "cursor-not-allowed opacity-50 hover:text-mute",
              )}
            >
              {m.icon}
              <span className="truncate">{m.label}</span>
              {m.disabled && (
                <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden>
                  <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
                  <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                  <path d="M12 14.75v2" />
                </svg>
              )}
              {m.disabled && m.disabledReason && <span className="sr-only">, needs {m.disabledReason}</span>}
            </button>
          );
        })}
      </div>
      {showDetail && mode && (
        <p id={`${uid}-d`} aria-live="polite" className="mt-2.5 flex min-h-[22px] flex-wrap items-center gap-x-2 gap-y-1 px-0.5 text-[12px] text-mute">
          <span key={mode.id} className="aui191-in inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-ink-2">{mode.model}</span>
            <span className="inline-flex items-center whitespace-nowrap rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              {mode.credits} {mode.credits === 1 ? "credit" : "credits"} / run
            </span>
            <span className="text-pretty">{mode.hint}</span>
          </span>
        </p>
      )}
    </div>
  );
}

export default ModelModeSwitch;
