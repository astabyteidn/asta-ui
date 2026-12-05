"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui133-edit { from { opacity: 0; transform: translateY(2px) } }
@media (prefers-reduced-motion: reduce) { .aui133 * { animation: none !important; transition-duration: 0s !important } }`;

export interface ScrubSliderProps {
  label: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Shown after the number, e.g. "%" or "px". */
  unit?: string;
  /** Formats the number for display. Defaults to the step's decimals. */
  format?: (n: number) => string;
  /** Form field name. A hidden input carries the value. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

/**
 * aui-133 · The whole field is the slider. Drag across it to set the value where your finger is, the fill
 * follows, and a plain click turns it into a text box for an exact number. Arrow keys step, Shift steps by ten.
 */
export function ScrubSlider({ label, value, defaultValue, onChange, min = 0, max = 100, step = 1, unit, format, name, disabled, className }: ScrubSliderProps) {
  const uid = useId();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const drag = useRef<{ x: number; left: number; width: number; moved: boolean } | null>(null);
  // Set when Esc cancels, so the blur that follows doesn't commit the draft.
  const cancelled = useRef(false);
  const [inner, setInner] = useState(defaultValue ?? min);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [bad, setBad] = useState(false);
  const [dragging, setDragging] = useState(false);

  const v = value ?? inner;
  const dp = decimals(step);
  const show = (n: number) => (format ? format(n) : n.toFixed(dp));
  const ratio = max > min ? (v - min) / (max - min) : 0;

  const set = (n: number) => {
    const snapped = Math.min(max, Math.max(min, Math.round((n - min) / step) * step + min));
    const clean = Number(snapped.toFixed(dp));
    if (clean === v) return;
    if (value === undefined) setInner(clean);
    onChange?.(clean);
  };

  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || editing || e.button !== 0) return;
    // Measured once per drag, never per move.
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = { x: e.clientX, left: r.left, width: r.width, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.x) < 3) return;
    if (!d.moved) setDragging(true);
    d.moved = true;
    set(min + ((e.clientX - d.left) / d.width) * (max - min));
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (d && !d.moved) startEdit();
  };

  const startEdit = () => {
    if (disabled) return;
    setDraft(show(v).replace(/[^\d.,-]/g, ""));
    setBad(false);
    cancelled.current = false;
    setEditing(true);
  };

  /** `soft` is a blur: a bad value is dropped instead of trapping focus. */
  const commit = (soft = false) => {
    const n = Number(draft.replace(",", ".").replace(/[^\d.-]/g, ""));
    if (draft.trim() === "" || Number.isNaN(n)) {
      if (soft) {
        setEditing(false);
        setBad(false);
        return;
      }
      setBad(true);
      input.current?.focus();
      return;
    }
    set(n);
    setEditing(false);
    if (!soft) requestFocus();
  };

  const requestFocus = () => setTimeout(() => box.current?.focus(), 0);

  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const big = e.shiftKey ? 10 : 1;
    const map: Record<string, number | undefined> = {
      ArrowRight: v + step * big,
      ArrowUp: v + step * big,
      ArrowLeft: v - step * big,
      ArrowDown: v - step * big,
      PageUp: v + step * 10,
      PageDown: v - step * 10,
      Home: min,
      End: max,
    };
    if (map[e.key] !== undefined) {
      e.preventDefault();
      set(map[e.key]!);
    } else if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      startEdit();
    }
  };

  return (
    <div className={cx("aui133 w-full", className)}>
      <style href="asta-aui133" precedence="asta">{CSS}</style>
      {name && <input type="hidden" name={name} value={v} />}
      <div
        ref={box}
        role="slider"
        tabIndex={disabled || editing ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={v}
        aria-valuetext={`${show(v)}${unit ?? ""}`}
        aria-disabled={disabled || undefined}
        aria-describedby={`${uid}-h`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
        className={cx(
          "group/ss relative flex h-10 touch-none select-none items-center overflow-hidden rounded-[10px] bg-paper-2 outline-none transition-[box-shadow] duration-150",
          "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]",
          disabled ? "cursor-not-allowed opacity-50" : editing ? "cursor-text" : "cursor-ew-resize",
        )}
      >
        {/* The fill. Scaled, not resized, so dragging never touches layout. */}
        <span
          aria-hidden
          className={cx(
            "absolute inset-0 origin-left bg-[color-mix(in_srgb,var(--color-brand)_14%,var(--color-paper-2))] bg-[image:linear-gradient(rgb(255_255_255/0.35),transparent)] ease-[cubic-bezier(.16,1,.3,1)]",
            dragging ? "transition-none" : "transition-[transform] duration-300",
            editing && "opacity-40",
          )}
          style={{ transform: `scaleX(${ratio})` }}
        />
        <span
          aria-hidden
          className={cx("pointer-events-none absolute inset-0 ease-[cubic-bezier(.16,1,.3,1)]", dragging ? "transition-none" : "transition-[transform] duration-300", editing && "opacity-0")}
          style={{ transform: `translateX(${ratio * 100}%)` }}
        >
          <span className="absolute inset-y-2.5 left-0 w-[2px] rounded-full bg-brand shadow-[0_0_0_2px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]" style={{ transform: `translateX(-${ratio * 100}%)` }} />
        </span>
        <span className="relative flex w-full items-center justify-between gap-3 px-3">
          <span className="truncate text-[13px] text-ink-2">{label}</span>
          {editing ? (
            <label className="flex items-center gap-1" style={{ animation: "aui133-edit .2s cubic-bezier(.16,1,.3,1) both" }}>
              <span className="sr-only">Exact value for {label}</span>
              <input
                ref={input}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={draft}
                aria-invalid={bad || undefined}
                onPointerDown={(e) => e.stopPropagation()}
                onChange={(e) => {
                  setDraft(e.target.value);
                  setBad(false);
                }}
                onKeyDown={(e) => {
                  e.stopPropagation();
                  if (e.key === "Enter") commit();
                  if (e.key === "Escape") {
                    cancelled.current = true;
                    setEditing(false);
                    requestFocus();
                  }
                }}
                onBlur={() => {
                  if (!cancelled.current && editing) commit(true);
                  cancelled.current = false;
                }}
                className={cx("h-7 w-[72px] rounded-[6px] bg-paper px-2 text-right text-[16px] font-medium tabular-nums text-ink outline-none sm:text-[13px]", bad ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1.5px_var(--color-brand)]")}
              />
              {unit && <span className="text-[13px] text-mute">{unit}</span>}
            </label>
          ) : (
            <span className="shrink-0 whitespace-nowrap text-[13px] font-medium tabular-nums tracking-[-0.01em] text-ink">
              {show(v)}
              {unit && <span className="ml-0.5 font-normal text-mute">{unit}</span>}
            </span>
          )}
        </span>
      </div>
      <p id={`${uid}-h`} className="mt-1 min-h-[16px] px-0.5 text-[11.5px] text-mute">
        {bad ? (
          <span className="font-medium text-ink">
            ! Type a number from {show(min)} to {show(max)}.
          </span>
        ) : editing ? (
          "Enter to set, Esc to cancel"
        ) : null}
      </p>
    </div>
  );
}

export default ScrubSlider;
