"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode, type Ref } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface FloatingFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "placeholder"> {
  /** Sits inside the box and floats up once the field has focus or a value. */
  label: string;
  /** Help text under the field. Replaced by the error while there is one. */
  hint?: ReactNode;
  /** An error message. Show it on blur or submit, not while typing. */
  error?: ReactNode;
  /** Shown on the right inside the box, e.g. a unit or an icon button. */
  trailing?: ReactNode;
  /** An example that appears only once the label has floated. */
  example?: string;
  ref?: Ref<HTMLInputElement>;
}

/**
 * aui-140 · A compact field whose label lives inside the box and floats up when you focus or fill it, so dense
 * forms stay short without losing the label. The label never disappears, the example only shows once it has
 * floated, and errors take the hint's place with an icon.
 */
export function FloatingField({ label, hint, error, trailing, example, required, disabled, className, id: idProp, value, defaultValue, onChange, onFocus, onBlur, ref, ...rest }: FloatingFieldProps) {
  const auto = useId();
  const id = idProp ?? auto;
  const [focused, setFocused] = useState(false);
  const [innerFilled, setInnerFilled] = useState(defaultValue !== undefined && String(defaultValue) !== "");
  const filled = value !== undefined ? String(value) !== "" : innerFilled;
  const up = focused || filled;
  const msg = error ?? hint;

  return (
    <div className={cx("w-full", className)}>
      <div
        className={cx(
          "relative flex h-[52px] items-stretch rounded-[10px] bg-paper transition-[box-shadow] duration-200",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_20%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
          "focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]",
          error ? "!shadow-[inset_0_0_0_1.5px_var(--color-ink),0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]" : false,
          disabled && "pointer-events-none bg-paper-2 opacity-60",
        )}
      >
        <label
          htmlFor={id}
          className={cx(
            "pointer-events-none absolute left-3 top-1/2 origin-left truncate text-[16px] transition-[transform,color] duration-200 motion-reduce:transition-none sm:text-[14px]",
            up ? (focused && !error ? "text-brand" : "text-ink-2") : "text-mute",
          )}
          style={{ transform: up ? "translateY(-112%) scale(.8)" : "translateY(-50%)", transitionTimingFunction: EASE, maxWidth: "calc(100% - 24px)" }}
        >
          {label}
          {required && (
            <span aria-hidden className="ml-0.5">
              *
            </span>
          )}
        </label>
        <input
          ref={ref}
          id={id}
          value={value}
          defaultValue={defaultValue}
          required={required}
          disabled={disabled}
          placeholder={up ? example : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={msg ? `${id}-m` : undefined}
          onChange={(e) => {
            if (value === undefined) setInnerFilled(e.target.value !== "");
            onChange?.(e);
          }}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
          className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent px-3 pb-1.5 pt-[20px] text-[16px] text-ink outline-none placeholder:text-mute sm:text-[14px]"
        />
        {trailing && <span className="flex shrink-0 items-center pr-3 text-[13px] tabular-nums text-mute">{trailing}</span>}
      </div>
      {msg && (
        <p id={`${id}-m`} className={cx("mt-1.5 flex items-start gap-1.5 px-0.5 text-[12.5px] leading-snug", error ? "font-medium text-ink" : "text-mute")}>
          {error && (
            <svg viewBox="0 0 16 16" className="mt-px size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <circle cx="8" cy="8" r="6.25" />
              <path d="M8 4.75v3.75M8 11h.01" strokeLinecap="round" />
            </svg>
          )}
          <span>{msg}</span>
        </p>
      )}
    </div>
  );
}

export default FloatingField;
