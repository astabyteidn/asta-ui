"use client";

import { useEffect, useId, useRef, useState } from "react";

const CSS = `@keyframes aui139-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui139 * { animation: none !important } }`;

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type AvailabilityResult = { available: true } | { available: false; suggestions?: string[] };

export interface AvailabilityFieldProps {
  label?: string;
  /** Form field name. */
  name?: string;
  /** Fixed text before the value, e.g. "https://". */
  prefix?: string;
  /** Fixed text after the value, e.g. ".astabyte.app". */
  suffix?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Checks a valid value. Resolve with whether it's free; reject for a network error. */
  check?: (value: string) => Promise<AvailabilityResult>;
  /** Called when the check settles, so a form can enable submit. */
  onAvailabilityChange?: (available: boolean | null) => void;
  minLength?: number;
  maxLength?: number;
  /** Help text under the field. */
  hint?: string;
  /** Pause after typing before checking, in ms. */
  debounce?: number;
  disabled?: boolean;
  className?: string;
}

type State = { kind: "idle" } | { kind: "checking" } | { kind: "free" } | { kind: "taken"; suggestions: string[] } | { kind: "error"; message: string };

const TAKEN = ["astabyte", "app", "admin", "studio", "nadia"];
const demoCheck = (v: string) =>
  new Promise<AvailabilityResult>((r) =>
    setTimeout(() => r(TAKEN.includes(v) ? { available: false, suggestions: [`${v}-hq`, `${v}-team`, `get${v}`] } : { available: true }), 650),
  );

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, "");

/**
 * aui-139 · A handle field that checks itself. Fixed prefix and suffix around the input, letters filtered as you
 * type, a format error only on blur, then a live availability check with a spinner, a word for the result and
 * one-tap suggestions when the name is taken.
 */
export function AvailabilityField({
  label = "Workspace address",
  name = "subdomain",
  prefix = "https://",
  suffix = ".astabyte.app",
  value,
  defaultValue = "",
  onValueChange,
  check = demoCheck,
  onAvailabilityChange,
  minLength = 3,
  maxLength = 30,
  hint = "Lowercase letters, numbers and dashes. You can change it later.",
  debounce = 450,
  disabled,
  className,
}: AvailabilityFieldProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  const [touched, setTouched] = useState(false);
  const [result, setResult] = useState<{ for: string; state: State } | null>(null);
  const run = useRef(0);
  const cb = useRef(onAvailabilityChange);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    cb.current = onAvailabilityChange;
  }, [onAvailabilityChange]);

  // A submit of the surrounding form counts as leaving the field, so its format error shows.
  useEffect(() => {
    const form = input.current?.form;
    if (!form) return;
    const onSubmit = () => setTouched(true);
    form.addEventListener("submit", onSubmit);
    return () => form.removeEventListener("submit", onSubmit);
  }, []);

  const formatError =
    v.length === 0 ? "Enter an address for your workspace." : v.length < minLength ? `Use at least ${minLength} characters.` : /^-|-$/.test(v) ? "Start and end with a letter or number." : null;
  const showFormat = touched && formatError;

  useEffect(() => {
    const n = ++run.current;
    if (formatError) {
      cb.current?.(null);
      return;
    }
    const t = setTimeout(() => {
      check(v)
        .then((r) => {
          if (n !== run.current) return;
          setResult({ for: v, state: r.available ? { kind: "free" } : { kind: "taken", suggestions: r.suggestions ?? [] } });
          cb.current?.(r.available);
        })
        .catch(() => {
          if (n !== run.current) return;
          setResult({ for: v, state: { kind: "error", message: "Couldn't check right now. We'll check again when you save." } });
          cb.current?.(null);
        });
    }, debounce);
    return () => clearTimeout(t);
    // `check` is usually an inline function; re-running on every render would spam the API.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, formatError, debounce]);

  // The result only counts for the value it was checked for; anything newer is still being checked.
  const state: State = formatError ? { kind: "idle" } : result?.for === v ? result.state : { kind: "checking" };

  const set = (next: string) => {
    const s = slug(next).slice(0, maxLength);
    if (value === undefined) setInner(s);
    onValueChange?.(s);
  };

  const invalid = Boolean(showFormat) || state.kind === "taken";
  const describedBy = `${id}-msg`;

  return (
    <div className={cx("aui139 w-full", className)}>
      <style href="asta-aui139" precedence="asta">{CSS}</style>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-medium tracking-[-0.005em] text-ink">
          {label}
        </label>
        <span className="text-[12px] tabular-nums text-mute" aria-hidden>
          {v.length}/{maxLength}
        </span>
      </div>
      <div
        className={cx(
          "mt-2 flex h-11 items-center overflow-hidden rounded-[9px] bg-paper transition-[box-shadow] duration-200",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_20%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
          "focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
          invalid && "!shadow-[inset_0_0_0_1.5px_var(--color-ink),0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        {prefix && (
          <span className="flex h-full select-none items-center bg-paper-2 px-3 text-[16px] text-mute shadow-[inset_-1px_0_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] max-[380px]:hidden sm:text-[14px]">{prefix}</span>
        )}
        <input
          ref={input}
          id={id}
          name={name}
          type="text"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={v}
          disabled={disabled}
          maxLength={maxLength}
          placeholder="your-team"
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(e) => set(e.target.value)}
          onBlur={() => setTouched(true)}
          className={cx("h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-mute sm:text-[14px]", "pl-3")}
        />
        <span className="select-none pr-2 text-[16px] text-mute sm:text-[14px]">{suffix}</span>
        <span className="grid w-8 shrink-0 place-items-center pr-1" aria-hidden>
          {state.kind === "checking" && <span className="size-4 animate-spin rounded-full border-[1.5px] border-line border-t-ink-2 motion-reduce:animate-none" />}
          {state.kind === "free" && (
            <svg viewBox="0 0 24 24" className="size-4 text-brand animate-[aui139-pop_.3s_cubic-bezier(.16,1,.3,1)_both]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 12 5.5 5.5L20 7" />
            </svg>
          )}
          {state.kind === "taken" && (
            <svg viewBox="0 0 24 24" className="size-4 text-ink animate-[aui139-pop_.3s_cubic-bezier(.16,1,.3,1)_both]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m5 5 14 14" />
              <path d="M19 5 5 19" />
            </svg>
          )}
        </span>
      </div>

      <div id={describedBy} className="mt-2 min-h-[36px] text-[12.5px] leading-relaxed" aria-live="polite">
        {showFormat ? (
          <p className="font-medium text-ink">{formatError}</p>
        ) : state.kind === "checking" ? (
          <p className="text-mute">Checking {v + suffix}…</p>
        ) : state.kind === "free" ? (
          <p className="text-ink-2">
            <span className="font-medium text-brand">Available.</span> Your workspace will live at <span className="font-medium text-ink">{v + suffix}</span>.
          </p>
        ) : state.kind === "taken" ? (
          <div>
            <p className="font-medium text-ink">{v + suffix} is taken. Try one of these:</p>
            {state.suggestions.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {state.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => set(s)}
                    className="h-7 rounded-[6px] bg-paper px-2.5 text-[12.5px] font-medium text-ink outline-none shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] transition-[background-color,transform] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.97]"
                  >
                    Use {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : state.kind === "error" ? (
          <p className="text-ink-2">{state.message}</p>
        ) : (
          <p className="text-mute">{hint}</p>
        )}
      </div>
    </div>
  );
}

export default AvailabilityField;
