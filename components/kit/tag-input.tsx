"use client";

import { useId, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface TagInputProps {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  /** Most tags allowed. */
  max?: number;
  placeholder?: string;
  label?: string;
  /** Form field name. Each tag is sent as its own hidden input with this name. */
  name?: string;
  className?: string;
}

/**
 * Type and press Enter or comma to add a tag. Backspace on an empty field marks the last tag, a second
 * Backspace removes it. Pasting "a, b, c" adds all three. A duplicate makes the existing tag shake.
 */
export function TagInput({ value, defaultValue = [], onChange, max = 8, placeholder = "Add a tag…", label = "Tags", name, className }: TagInputProps) {
  const [inner, setInner] = useState(defaultValue);
  const tags = value ?? inner;
  const [text, setText] = useState("");
  const [armed, setArmed] = useState(false);
  const [shake, setShake] = useState<{ tag: string; n: number } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const full = tags.length >= max;

  const set = (next: string[]) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const add = (raw: string[]) => {
    const next = [...tags];
    for (const r of raw) {
      const t = r.trim().replace(/\s+/g, " ");
      if (!t) continue;
      const dup = next.find((x) => x.toLowerCase() === t.toLowerCase());
      if (dup) {
        setShake((s) => ({ tag: dup, n: (s?.n ?? 0) + 1 }));
        continue;
      }
      if (next.length >= max) break;
      next.push(t);
    }
    if (next.length !== tags.length) set(next);
    setText("");
  };

  const remove = (t: string) => {
    set(tags.filter((x) => x !== t));
    setArmed(false);
    input.current?.focus();
  };

  return (
    <div className={cx("w-full", className)}>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        <span className={cx("font-mono text-[11px] tabular-nums transition-colors", full ? "text-ink" : "text-mute")} aria-live="polite">
          {tags.length}/{max}
        </span>
      </div>
      <div
        onClick={() => input.current?.focus()}
        className={cx(
          "flex min-h-11 w-full cursor-text flex-wrap items-center gap-1.5 rounded-[9px] bg-paper p-1.5 transition-shadow duration-200",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]",
          "focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]",
        )}
      >
        <style href="asta-tag-input" precedence="asta">{`
          @keyframes kit-tag-in { from { transform: scale(.6); opacity: 0 } }
          @keyframes kit-tag-shake { 0%,100% { transform: none } 20% { transform: translateX(-4px) } 40% { transform: translateX(4px) } 60% { transform: translateX(-3px) } 80% { transform: translateX(2px) } }
          @media (prefers-reduced-motion: reduce) { [data-kit-tag] { animation: none !important } }
        `}</style>
        <ul className="contents" aria-label={label}>
          {tags.map((t, i) => {
            const last = i === tags.length - 1;
            const shaking = shake?.tag === t;
            return (
              <li
                key={shaking ? `${t}-${shake.n}` : t}
                data-kit-tag
                className={cx(
                  "flex h-8 items-center gap-1 rounded-md pl-3 pr-1 text-[13px] transition-colors duration-200",
                  last && armed ? "bg-ink text-paper" : "bg-paper-2 text-ink",
                )}
                style={{ animation: shaking ? "kit-tag-shake .4s ease" : "kit-tag-in .35s cubic-bezier(.16,1,.3,1)" }}
              >
                {t}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    remove(t);
                  }}
                  aria-label={`Remove ${t}`}
                  className={cx(
                    "flex h-6 w-6 items-center justify-center rounded-[5px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/50",
                    last && armed ? "hover:bg-paper/20" : "text-mute hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] hover:text-ink",
                  )}
                >
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m5 5 14 14" />
                    <path d="M19 5 5 19" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
        <input
          ref={input}
          id={id}
          autoComplete="off"
          enterKeyHint="enter"
          value={text}
          disabled={full && !text}
          placeholder={full ? "Limit reached" : tags.length ? "" : placeholder}
          onChange={(e) => {
            setArmed(false);
            const v = e.target.value;
            if (v.includes(",")) add(v.split(","));
            else setText(v);
          }}
          onPaste={(e) => {
            const v = e.clipboardData.getData("text");
            if (/[,\n]/.test(v)) {
              e.preventDefault();
              add(v.split(/[,\n]/));
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add([text]);
            } else if (e.key === "Backspace" && !text && tags.length) {
              if (armed) remove(tags[tags.length - 1]);
              else setArmed(true);
            } else if (e.key === "Escape") setArmed(false);
          }}
          onBlur={() => {
            setArmed(false);
            if (text.trim()) add([text]);
          }}
          className="h-8 min-w-[4rem] flex-1 bg-transparent px-2 text-[16px] sm:text-[14px] text-ink outline-none placeholder:text-mute disabled:cursor-not-allowed"
        />
      </div>
      {name && tags.map((t) => <input key={t} type="hidden" name={name} value={t} />)}
      <p className="mt-2 text-[12px] text-mute">
        <kbd className="font-sans text-ink-2">Enter</kbd> or <kbd className="font-sans text-ink-2">,</kbd> to add ·{" "}
        <kbd className="font-sans text-ink-2">⌫</kbd> twice to remove
      </p>
    </div>
  );
}

export default TagInput;
