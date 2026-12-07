"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui113-flash { 0% { opacity: .9 } 100% { opacity: 0 } }
@media (prefers-reduced-motion: reduce) { .aui113 * { animation: none !important; transition-duration: 0s !important } }`;

export interface CopyFieldProps {
  /** Visible label above the field. */
  label: string;
  /** The full value. It is what gets copied. */
  value: string;
  /** Hides the value behind dots with a show button, for keys and tokens. */
  secret?: boolean;
  /** Characters left visible at the end when hidden. Default 4. */
  keepEnd?: number;
  /** A line under the field. */
  hint?: string;
  /** How long "Copied" shows, in ms. */
  timeout?: number;
  onCopy?: (value: string) => void;
  /** Shows a regenerate button. Throw to show an error. */
  onRegenerate?: () => Promise<void> | void;
  className?: string;
}

async function writeText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

const mask = (v: string, keep: number) => {
  const cut = v.indexOf("_", 3) > -1 && v.indexOf("_", 3) < 10 ? v.indexOf("_", 3) + 1 : 0;
  const head = v.slice(0, cut);
  return head + "•".repeat(Math.max(8, Math.min(24, v.length - cut - keep))) + v.slice(-keep);
};

/**
 * aui-113 · A read-only field with its copy button attached, for API keys, IDs and webhook URLs. Secrets stay
 * masked until you show them, but always copy in full. The field flashes once when it copies.
 */
export function CopyField({ label, value, secret, keepEnd = 4, hint, timeout = 1800, onCopy, onRegenerate, className }: CopyFieldProps) {
  const uid = useId();
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [shown, setShown] = useState(!secret);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const [flash, setFlash] = useState(0);
  const [regen, setRegen] = useState<"idle" | "busy" | "error">("idle");

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const ok = await writeText(value);
    if (!ok) {
      // Leave it selected so Ctrl+C still works.
      setShown(true);
      setTimeout(() => field.current?.select(), 0);
    }
    setState(ok ? "copied" : "failed");
    if (ok) {
      setFlash((f) => f + 1);
      onCopy?.(value);
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), timeout);
  };

  const regenerate = async () => {
    setRegen("busy");
    try {
      await onRegenerate?.();
      setRegen("idle");
    } catch {
      setRegen("error");
    }
  };

  const done = state === "copied";

  return (
    <div className={cx("aui113 w-full", className)}>
      <style href="asta-aui113" precedence="asta">{CSS}</style>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor={`${uid}-f`} className="text-[12px] font-medium text-ink-2">
          {label}
        </label>
        {onRegenerate && (
          <Button
            variant="ghost"
            size="xs"
            onClick={regenerate}
            loading={regen === "busy"}
            aria-label={regen === "busy" ? `Regenerating ${label}` : undefined}
            className="-mr-1.5 text-mute"
            iconLeft={
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3" />
              </svg>
            }
          >
            Regenerate
          </Button>
        )}
      </div>
      <div className="relative flex h-11 items-stretch gap-0.5 overflow-hidden rounded-[10px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow] duration-150 has-[input:focus-visible]:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
        {flash > 0 && <span key={flash} aria-hidden className="pointer-events-none absolute inset-0 bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)]" style={{ animation: "aui113-flash .7s cubic-bezier(.16,1,.3,1) both" }} />}
        <input
          ref={field}
          id={`${uid}-f`}
          readOnly
          type="text"
          name={label.toLowerCase().replace(/\W+/g, "-")}
          autoComplete="off"
          spellCheck={false}
          value={shown ? value : mask(value, keepEnd)}
          onFocus={(e) => shown && e.currentTarget.select()}
          aria-describedby={hint ? `${uid}-h` : undefined}
          className="relative min-w-0 flex-1 bg-transparent pl-2.5 pr-1 font-mono text-[16px] tracking-[-0.01em] text-ink outline-none sm:text-[12.5px]"
        />
        {secret && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-pressed={shown}
            aria-label={shown ? `Hide ${label}` : `Show ${label}`}
            className="relative grid w-9 shrink-0 place-items-center rounded-[7px] text-mute outline-none transition-[color,background-color] duration-150 hover:bg-paper/70 hover:text-ink focus-visible:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:text-ink"
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" />
              <circle cx="8" cy="8" r="2" />
              {shown && <path d="m2.5 2.5 11 11" />}
            </svg>
          </button>
        )}
        <button
          type="button"
          onClick={copy}
          className={cx(
            "relative flex shrink-0 items-center gap-1.5 rounded-[7px] px-3 text-[13px] font-medium tracking-[-0.01em] outline-none transition-[background-color,color,transform] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.97]",
            "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]",
            done ? "text-brand" : "text-ink hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))]",
          )}
        >
          <span className="relative h-4 w-4" aria-hidden>
            <svg strokeLinecap="round" viewBox="0 0 24 24" className={cx("absolute inset-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]", done ? "scale-75 opacity-0" : "opacity-100")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
              <rect x="9.5" y="9.5" width="11" height="11" rx="2" />
              <path d="M14.5 6.5v-1a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1" />
            </svg>
            <svg viewBox="0 0 24 24" className={cx("absolute inset-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]", done ? "opacity-100" : "scale-75 opacity-0")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 12 5.5 5.5L20 7" />
            </svg>
          </span>
          <span className="grid">
            <span className={cx("col-start-1 row-start-1 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]", done ? "-translate-y-2 opacity-0" : "opacity-100")}>Copy</span>
            <span aria-hidden className={cx("col-start-1 row-start-1 transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]", done ? "opacity-100" : "translate-y-2 opacity-0")}>
              Copied
            </span>
          </span>
        </button>
      </div>
      <p id={`${uid}-h`} className="mt-2 min-h-[18px] text-pretty text-[12px] leading-[1.5] text-mute" aria-live="polite">
        {state === "failed" ? (
          <span className="font-medium text-ink">! Couldn&apos;t reach the clipboard. The value is selected, press Ctrl+C.</span>
        ) : regen === "error" ? (
          <span className="font-medium text-ink">! Couldn&apos;t make a new key. The old one still works.</span>
        ) : done ? (
          <span className="sr-only">{label} copied</span>
        ) : null}
        {state === "idle" && regen !== "error" && hint}
      </p>
    </div>
  );
}

export default CopyField;
