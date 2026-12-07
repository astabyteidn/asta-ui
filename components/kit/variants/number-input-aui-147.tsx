"use client";

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui147-in { from { opacity: 0; transform: translateY(-2px) } }
@media (prefers-reduced-motion: reduce) { .aui147, .aui147 * { animation: none !important; transition: none !important } }`;

export interface TopUpAmountInputProps {
  label?: string;
  /** Controlled amount. `null` is an empty field. */
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Shown before the number, e.g. "Rp". */
  currency?: string;
  /** Grouping style for the number. Default "id-ID" (12.500.000). */
  locale?: string;
  /** Quick picks under the field. */
  presets?: number[];
  /** A line under the field, e.g. the current balance. */
  hint?: ReactNode;
  /** Field name for forms. The hidden input carries the plain number. */
  name?: string;
  id?: string;
  disabled?: boolean;
  /** An error from outside, e.g. after the server refused. Wins over the built-in checks. */
  error?: string;
  className?: string;
}

const digitsOf = (s: string) => s.replace(/\D/g, "");

/**
 * A money field for top-ups and transfers. It groups digits as you type and keeps the caret where it was,
 * offers quick amounts, and checks the limits when you leave the field rather than while you type.
 */
export function TopUpAmountInput({
  label = "Amount",
  value,
  defaultValue = null,
  onChange,
  min = 10_000,
  max = 10_000_000,
  currency = "Rp",
  locale = "id-ID",
  presets = [50_000, 100_000, 250_000, 500_000],
  hint,
  name,
  id,
  disabled,
  error,
  className,
}: TopUpAmountInputProps) {
  const auto = useId();
  const fieldId = id ?? `${auto}-amount`;
  const [inner, setInner] = useState<number | null>(defaultValue);
  const amount = value === undefined ? inner : value;
  const [blurred, setBlurred] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  const fmt = (n: number) => n.toLocaleString(locale);
  const text = amount === null ? "" : fmt(amount);

  // Put the caret back after the same number of digits it followed before regrouping.
  useLayoutEffect(() => {
    const el = input.current;
    const want = caret.current;
    if (!el || want === null || document.activeElement !== el) return;
    caret.current = null;
    let seen = 0;
    let pos = 0;
    while (pos < text.length && seen < want) {
      if (/\d/.test(text[pos]!)) seen++;
      pos++;
    }
    el.setSelectionRange(pos, pos);
  }, [text]);

  const set = (n: number | null) => {
    if (value === undefined) setInner(n);
    onChange?.(n);
  };

  const local =
    amount === null ? "Enter an amount to top up" : amount < min ? `Top up at least ${currency} ${fmt(min)}` : amount > max ? `The most per top-up is ${currency} ${fmt(max)}` : "";
  const shownError = error || (blurred ? local : "");
  const errId = `${fieldId}-err`;
  const hintId = `${fieldId}-hint`;

  return (
    <div className={cx("aui147 flex w-full flex-col gap-2", className)}>
      <style href="asta-aui147" precedence="asta">{KEYFRAMES}</style>
      <label htmlFor={fieldId} className="text-[12px] font-medium text-mute">
        {label}
      </label>
      <div
        className={cx(
          "flex h-[68px] cursor-text items-center gap-2.5 rounded-[12px] bg-paper-2 px-4 transition-[background-color,box-shadow] duration-200 ease-[cubic-bezier(.16,1,.3,1)]",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]",
          "focus-within:bg-paper focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
          shownError && "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-ink)]",
          disabled && "opacity-50",
        )}
        onClick={() => input.current?.focus()}
      >
        <span aria-hidden className="pt-1 text-[16px] font-medium tracking-[-0.01em] text-mute">
          {currency}
        </span>
        <input
          ref={input}
          id={fieldId}
          type="text"
          inputMode="numeric"
          autoComplete="transaction-amount"
          placeholder="0"
          disabled={disabled}
          value={text}
          aria-invalid={!!shownError || undefined}
          aria-describedby={cx(!!shownError && errId, !!hint && hintId) || undefined}
          onChange={(e) => {
            const raw = e.target.value;
            const before = digitsOf(raw.slice(0, e.target.selectionStart ?? raw.length)).replace(/^0+/, "").length;
            const d = digitsOf(raw).replace(/^0+(?=\d)/, "").slice(0, 13);
            caret.current = before;
            set(d === "" ? null : Number(d));
          }}
          onBlur={() => setBlurred(true)}
          onFocus={() => error === undefined && setBlurred(false)}
          className="min-w-0 flex-1 bg-transparent text-[32px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink outline-none placeholder:text-mute disabled:cursor-not-allowed"
        />
        {amount !== null && !disabled && (
          <button
            type="button"
            aria-label="Clear amount"
            onClick={(e) => {
              e.stopPropagation();
              set(null);
              input.current?.focus();
            }}
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
              <path d="m5 5 14 14" />
              <path d="M19 5 5 19" />
            </svg>
          </button>
        )}
      </div>
      {name && <input type="hidden" name={name} value={amount ?? ""} />}

      {shownError ? (
        <p id={errId} className="flex animate-[aui147-in_.3s_cubic-bezier(.16,1,.3,1)_both] items-center gap-1.5 text-[12.5px] font-medium text-ink">
          <span aria-hidden className="grid h-4 w-4 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">
            !
          </span>
          {shownError}
        </p>
      ) : (
        hint && (
          <p id={hintId} className="text-[12.5px] text-mute">
            {hint}
          </p>
        )
      )}

      {presets.length > 0 && (
        <div role="group" aria-label="Quick amounts" className="mt-1 grid grid-cols-2 gap-1 rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:grid-cols-4">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              disabled={disabled}
              aria-pressed={amount === p}
              onClick={() => {
                set(p);
                setBlurred(true);
              }}
              className={cx(
                "h-9 whitespace-nowrap rounded-[7px] text-[13px] font-medium tabular-nums outline-none transition-[background-color,color,box-shadow,transform] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-50",
                amount === p
                  ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
                  : "text-ink-2 hover:bg-paper/60 hover:text-ink",
              )}
            >
              <span className="text-mute">{currency}</span> {fmt(p)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default TopUpAmountInput;
