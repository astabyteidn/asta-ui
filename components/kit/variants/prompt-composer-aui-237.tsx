"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui237-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes aui237-breathe { 0%, 100% { opacity: .5 } 50% { opacity: 1 } }
@keyframes aui237-twinkle { 0%, 100% { transform: rotate(0deg) scale(1) } 50% { transform: rotate(45deg) scale(.85) } }
@media (prefers-reduced-motion: reduce) { .aui237 * { animation: none !important } }
`;

export type InlinePromptStatus = "idle" | "running" | "review";

export interface InlinePromptBarProps {
  status?: InlinePromptStatus;
  /** Send the instruction. In review it refines the last result. */
  onSubmit?: (prompt: string) => void;
  /** Stop while running. Escape does the same. */
  onStop?: () => void;
  /** Close the bar while idle. Escape does the same. */
  onCancel?: () => void;
  /** Keep the suggestion (⌘ or Ctrl + Enter). */
  onAccept?: () => void;
  /** Throw the suggestion away. Escape does the same in review. */
  onDiscard?: () => void;
  /** Quick instructions shown while the field is empty. */
  suggestions?: string[];
  /** What the assistant is working on, e.g. "the selected paragraph". */
  target?: string;
  className?: string;
}

const SPARK = "M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8l5.1-1.4z";

/**
 * aui-237 · A one-line prompt that opens under selected text to edit it in place. Type an instruction or pick a
 * quick one, watch it work, then accept, discard or refine the result from the same bar. Enter sends, ⌘ + Enter
 * accepts, and Escape always backs out one step: cancel, stop or discard.
 */
export function InlinePromptBar({
  status = "idle",
  onSubmit,
  onStop,
  onCancel,
  onAccept,
  onDiscard,
  suggestions = ["Make it shorter", "Fix spelling and grammar", "Sound more friendly", "Translate to Bahasa Indonesia"],
  target = "the selection",
  className,
}: InlinePromptBarProps) {
  const uid = useId();
  const [text, setText] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const running = status === "running";
  const review = status === "review";

  // Land on Accept when a result arrives, and back in the field when it’s gone. Never on mount.
  const prevStatus = useRef(status);
  useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    if (prev === status) return;
    if (status === "review") resultRef.current?.querySelector("button")?.focus();
    else if (status === "idle") field.current?.focus({ preventScroll: true });
  }, [status]);

  const send = (p: string) => {
    const t = p.trim();
    if (!t || running) return;
    onSubmit?.(t);
    setText("");
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (running) onStop?.();
      else if (review) onDiscard?.();
      else onCancel?.();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && review) {
      e.preventDefault();
      onAccept?.();
    }
  };

  return (
    <div onKeyDown={onKey} className={cx("aui237 w-full", className)}>
      <style href="asta-aui237" precedence="asta">{CSS}</style>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
        aria-busy={running || undefined}
        className={cx(
          "flex items-center gap-2.5 rounded-[12px] bg-paper py-1.5 pl-3.5 pr-1.5 transition-[box-shadow] duration-200",
          "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_16px_36px_-14px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]",
          "focus-within:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-brand)_55%,transparent),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_12%,transparent),0_16px_36px_-14px_color-mix(in_srgb,var(--color-ink)_24%,transparent)]",
        )}
      >
        <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={cx("size-4 shrink-0 text-brand", running && "animate-[aui237-twinkle_1.2s_cubic-bezier(.16,1,.3,1)_infinite]")}>
          <path d={SPARK} />
        </svg>
        <label htmlFor={`${uid}-q`} className="sr-only">
          {review ? "Tell the assistant what to change" : `Ask the assistant to edit ${target}`}
        </label>
        <div className="relative min-w-0 flex-1">
          <input
            ref={field}
            id={`${uid}-q`}
            name="prompt"
            autoComplete="off"
            value={text}
            readOnly={running}
            onChange={(e) => setText(e.target.value)}
            placeholder={review ? "Refine it, e.g. keep the numbers" : "Edit with AI, e.g. make it shorter"}
            className={cx("h-9 w-full bg-transparent text-[16px] text-ink outline-none placeholder:text-mute sm:text-[14px]", running && "opacity-0")}
          />
          {running && (
            <span className="pointer-events-none absolute inset-0 flex items-center truncate text-[14px] text-ink-2 animate-[aui237-breathe_1.6s_ease-in-out_infinite]" aria-live="polite">
              Editing {target}…
            </span>
          )}
        </div>
        {running ? (
          <Button variant="outline" size="sm" onClick={onStop} kbd="Esc">
            <span aria-hidden className="size-2 rounded-[2px] bg-current" />
            Stop
          </Button>
        ) : (
          <Button type="submit" variant="solid" size="sm" iconOnly disabled={!text.trim()} aria-label={review ? "Refine the result" : "Send instruction"}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 20V4" />
              <path d="m6 10 6-6 6 6" />
            </svg>
          </Button>
        )}
      </form>

      {review && (
        <div ref={resultRef} className="mt-2.5 flex flex-wrap items-center gap-1.5 animate-[aui237-in_.3s_cubic-bezier(.16,1,.3,1)_both]" role="group" aria-label="Result">
          <Button variant="solid" size="sm" onClick={onAccept} kbd="⌘↵">
            Accept change
          </Button>
          <Button variant="ghost" size="sm" onClick={onDiscard}>
            Discard
          </Button>
          <span className="ml-auto text-[12px] text-mute max-sm:basis-full max-sm:pt-1">Check the change above, then accept or refine it.</span>
        </div>
      )}

      {status === "idle" && !text && suggestions.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap gap-1.5 animate-[aui237-in_.3s_cubic-bezier(.16,1,.3,1)_both]" aria-label="Quick instructions">
          {suggestions.map((s) => (
            <li key={s}>
              <button type="button" onClick={() => send(s)} className="h-7 rounded-[7px] bg-paper-2 px-2.5 text-[12.5px] text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_7%,var(--color-paper-2))] hover:text-ink active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50">
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default InlinePromptBar;
