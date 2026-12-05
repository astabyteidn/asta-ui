"use client";

import { useEffect, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui148-open { from { opacity: 0; transform: scale(.92) } }
@keyframes aui148-num-up { from { opacity: 0; transform: translateY(60%) } }
@keyframes aui148-num-down { from { opacity: 0; transform: translateY(-60%) } }
@keyframes aui148-note { from { opacity: 0; transform: translateY(-2px) } }
@media (prefers-reduced-motion: reduce) { .aui148, .aui148 * { animation: none !important; transition: none !important } }`;

export interface CartQuantityProps {
  /** Controlled quantity. 0 shows the Add button. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** Units in stock. The + button stops here and says so. */
  stock?: number;
  /** Product name, used in the button labels, e.g. "Tote bag". */
  product?: string;
  /** Label of the empty state button. Default "Add to cart". */
  addLabel?: string;
  /** Shows a spinner on the control while the cart saves. */
  busy?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
  className?: string;
}

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const PLUS = "M12 5v14M5 12h14";
const MINUS = "M5 12h14";
const TRASH = "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5M10 11v5M14 11v5";

/**
 * The quantity control on a product card. It starts as one Add button and opens into − count + once there is
 * something in the cart. At one, the minus becomes a bin, and at the stock limit + stops and says how many are
 * left. The count rolls up or down with the change.
 */
export function CartQuantity({ value, defaultValue = 0, onChange, stock = 99, product = "item", addLabel = "Add to cart", busy, disabled, size = "md", className }: CartQuantityProps) {
  const [inner, setInner] = useState(defaultValue);
  const qty = value ?? inner;
  const [dir, setDir] = useState<"up" | "down">("up");
  const [note, setNote] = useState(false);
  const noteTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const addBtn = useRef<HTMLButtonElement>(null);
  const plusBtn = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);

  useEffect(() => () => clearTimeout(noteTimer.current), []);

  // Keep focus on the control when it swaps between the Add button and the stepper.
  useEffect(() => {
    if (!refocus.current) return;
    refocus.current = false;
    (qty > 0 ? plusBtn : addBtn).current?.focus();
  }, [qty]);

  const set = (n: number) => {
    const next = Math.max(0, Math.min(stock, n));
    if (next === qty) {
      if (n > stock) {
        setNote(true);
        clearTimeout(noteTimer.current);
        noteTimer.current = setTimeout(() => setNote(false), 2200);
      }
      return;
    }
    setDir(next > qty ? "up" : "down");
    if ((qty === 0) !== (next === 0)) refocus.current = true;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const h = size === "md" ? "h-10" : "h-8";
  const sq = size === "md" ? "w-10" : "w-8";
  const out = stock <= 0;

  return (
    <div data-aui148 className={cx("aui148 relative inline-flex flex-col items-stretch", className)}>
      <style href="asta-aui148" precedence="asta">{KEYFRAMES}</style>
      {qty === 0 ? (
        <button
          ref={addBtn}
          type="button"
          disabled={disabled || out}
          onClick={() => set(1)}
          className={cx(
            h,
            "inline-flex items-center justify-center gap-2 rounded-lg px-4 font-medium outline-none transition-[background-color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none",
            size === "md" ? "text-[14px]" : "text-[13px]",
            out ? "bg-paper-2 text-mute" : "bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] disabled:opacity-50",
          )}
        >
          {out ? (
            "Sold out"
          ) : (
            <>
              <Icon d={PLUS} />
              {addLabel}
            </>
          )}
        </button>
      ) : (
        <div
          role="group"
          aria-label={`${product} quantity`}
          aria-busy={busy || undefined}
          className={cx(
            h,
            "inline-flex origin-center animate-[aui148-open_.32s_cubic-bezier(.16,1,.3,1)_both] items-center justify-between rounded-lg bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <button
            type="button"
            aria-label={qty === 1 ? `Remove ${product} from cart` : `One less ${product}`}
            disabled={disabled}
            onClick={() => set(qty - 1)}
            className={cx(sq, "grid h-full shrink-0 place-items-center rounded-l-lg text-ink-2 outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper-2 hover:text-ink active:scale-90 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50")}
          >
            <Icon d={qty === 1 ? TRASH : MINUS} />
          </button>
          <span className={cx("relative grid min-w-[2.5rem] flex-1 place-items-center overflow-hidden px-1 font-medium tabular-nums text-ink", size === "md" ? "text-[15px]" : "text-[13.5px]")}>
            <span aria-live="polite" className="sr-only">
              {qty} in cart
            </span>
            <span key={qty} aria-hidden className={cx(busy ? "opacity-40" : "", dir === "up" ? "animate-[aui148-num-up_.28s_cubic-bezier(.16,1,.3,1)_both]" : "animate-[aui148-num-down_.28s_cubic-bezier(.16,1,.3,1)_both]")}>
              {qty}
            </span>
          </span>
          <button
            ref={plusBtn}
            type="button"
            aria-label={`One more ${product}`}
            aria-disabled={qty >= stock || undefined}
            disabled={disabled}
            onClick={() => set(qty + 1)}
            className={cx(
              sq,
              "grid h-full shrink-0 place-items-center rounded-r-lg text-ink-2 outline-none transition-[background-color,color,transform,opacity] duration-150 hover:bg-paper-2 hover:text-ink active:scale-90 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50",
              qty >= stock && "opacity-35 hover:bg-transparent active:scale-100",
            )}
          >
            <Icon d={PLUS} />
          </button>
        </div>
      )}
      <p aria-live="polite" className="pointer-events-none absolute left-0 right-0 top-full mt-1.5 text-center text-[11.5px] font-medium text-ink">
        {note && (
          <span key="n" className="inline-block animate-[aui148-note_.3s_cubic-bezier(.16,1,.3,1)_both]">
            Only {stock} in stock
          </span>
        )}
      </p>
    </div>
  );
}

export default CartQuantity;
