"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const num = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n));
const rp = (n: number) => `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(n))}`;

export interface CreditPack {
  id: string;
  credits: number;
  /** Price in rupiah. */
  price: number;
  /** A short note under the price, e.g. "Save 5%". */
  note?: string;
}

export interface CreditBalanceProps {
  /** Credits left right now. */
  balance?: number;
  /** Rupiah per credit, for the "worth" line. */
  creditPrice?: number;
  /** Credits used per day, oldest first. The last 14 days read best. */
  daily?: number[];
  packs?: CreditPack[];
  /** Pack chosen on mount. */
  defaultPack?: string;
  /** Runway in days under which the card warns. */
  lowAfterDays?: number;
  autoRecharge?: boolean;
  /** Balance that triggers an automatic top-up. */
  rechargeBelow?: number;
  /** Buy a pack. Resolve when the credits land, throw to show an error. */
  onTopUp?: (pack: CreditPack) => Promise<void> | void;
  onAutoRechargeChange?: (on: boolean) => void;
  /** Shows a skeleton that keeps the final layout. */
  loading?: boolean;
  /** Shows an error in place of the balance. */
  error?: string;
  onRetry?: () => void;
  title?: string;
  className?: string;
}

const PACKS: CreditPack[] = [
  { id: "s", credits: 5000, price: 500000 },
  { id: "m", credits: 10000, price: 950000, note: "Save 5%" },
  { id: "l", credits: 25000, price: 2250000, note: "Save 10%" },
];
const DAILY = [940, 1120, 880, 1310, 1460, 720, 610, 1280, 1390, 1510, 1440, 1620, 820, 1380];

/**
 * aui-069 · A prepaid credit wallet instead of metered limits: the balance, how many days it lasts at the
 * current pace, a 14-day burn chart, top-up packs and an auto-recharge switch.
 */
export function CreditBalance({
  balance: start = 9840,
  creditPrice = 100,
  daily = DAILY,
  packs = PACKS,
  defaultPack = "m",
  lowAfterDays = 7,
  autoRecharge: autoStart = false,
  rechargeBelow = 2000,
  onTopUp,
  onAutoRechargeChange,
  loading,
  error,
  onRetry,
  title = "Credits",
  className,
}: CreditBalanceProps) {
  const uid = useId();
  const [balance, setBalance] = useState(start);
  const [pick, setPick] = useState(defaultPack);
  const [auto, setAuto] = useState(autoStart);
  const [state, setState] = useState<"idle" | "busy" | "done" | "fail">("idle");
  const [note, setNote] = useState("");
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  const pace = daily.length ? daily.slice(-7).reduce((a, b) => a + b, 0) / Math.min(7, daily.length) : 0;
  const days = pace ? Math.floor(balance / pace) : Infinity;
  const low = days < lowAfterDays;
  const max = Math.max(1, ...daily);
  const pack = packs.find((p) => p.id === pick) ?? packs[0];

  const buy = async () => {
    if (!pack || state === "busy") return;
    setState("busy");
    setNote("");
    try {
      await onTopUp?.(pack);
      setBalance((b) => b + pack.credits);
      setState("done");
      setNote(`Added ${num(pack.credits)} credits. They are ready to use.`);
    } catch {
      setState("fail");
      setNote("The payment didn't go through. Check your card in Billing and try again.");
    }
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const n = (i + step + packs.length) % packs.length;
    setPick(packs[n].id);
    radios.current[n]?.focus();
  };

  return (
    <section
      aria-labelledby={`${uid}-t`}
      aria-busy={loading || undefined}
      className={cx(
        "w-full max-w-[460px] rounded-[14px] bg-paper p-5 sm:p-6",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-credit-balance" precedence="asta">{`@keyframes asta-cb-roll{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}.asta-cb-roll{display:inline-block;animation:asta-cb-roll .35s ${EASE} both}@media (prefers-reduced-motion:reduce){.asta-cb-roll{animation:none}}`}</style>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-[13px] text-mute">Prepaid, never expires</p>
        </div>
        {!loading && !error && (
          <span className={cx("inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium", low ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {low ? <path d="M8 2.5 14 13H2L8 2.5ZM8 6.5v3M8 11.2v.1" /> : <path d="M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM8 4.5V8l2.5 1.5" />}
            </svg>
            {low ? "Running low" : "Healthy"}
          </span>
        )}
      </div>

      {/* Balance and runway. The skeleton keeps the same height. */}
      <div className="mt-5 min-h-[76px]">
        {loading ? (
          <div aria-hidden className="space-y-2.5">
            <div className="h-9 w-44 animate-pulse rounded-[8px] bg-paper-2 motion-reduce:animate-none" />
            <div className="h-4 w-60 animate-pulse rounded-[6px] bg-paper-2 motion-reduce:animate-none" />
          </div>
        ) : error ? (
          <div role="alert" className="rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <p className="text-[13.5px] font-medium text-ink">Couldn&apos;t load your balance</p>
            <p className="mt-0.5 text-[13px] text-ink-2">{error}</p>
            {onRetry && (
              <Button variant="outline" size="xs" className="mt-2.5" onClick={onRetry}>
                Try again
              </Button>
            )}
          </div>
        ) : (
          <>
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span key={balance} className="asta-cb-roll text-[36px] font-medium leading-none tracking-[-0.035em] text-ink tabular-nums">{num(balance)}</span>
              <span className="text-[13px] text-mute">credits</span>
              <span className="ml-auto whitespace-nowrap rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">≈ {rp(balance * creditPrice)}</span>
            </p>
            <p className="mt-2.5 text-pretty text-[13.5px] leading-relaxed text-ink-2">
              {days === Infinity ? (
                "No usage yet, so this balance won't run out."
              ) : (
                <>
                  Lasts about <span className="font-medium text-ink">{days} {days === 1 ? "day" : "days"}</span> at {num(pace)} a day.
                </>
              )}
            </p>
          </>
        )}
      </div>

      {/* Daily burn. Bars grow with scaleY so nothing reflows. */}
      {daily.length > 0 && (
      <figure className="mt-4 rounded-[10px] bg-paper-2 px-3 pb-2.5 pt-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        <div className="flex h-16 items-end gap-[3px] bg-[linear-gradient(to_top,color-mix(in_srgb,var(--color-ink)_6%,transparent)_1px,transparent_1px)] bg-[length:100%_33.3%]" role="img" aria-label={`Credits used per day over the last ${daily.length} days, from ${num(Math.min(...daily))} to ${num(max)}.`}>
          {daily.map((d, i) => (
            <span
              key={i}
              aria-hidden
              className={cx("h-full flex-1 origin-bottom rounded-[3px] transition-transform duration-500 motion-reduce:transition-none", loading ? "bg-paper-2" : i === daily.length - 1 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]")}
              style={{ transform: `scaleY(${loading ? 0.3 : Math.max(0.04, d / max)})`, transitionTimingFunction: EASE }}
            />
          ))}
        </div>
        <figcaption className="mt-2 flex justify-between text-[11px] tabular-nums text-mute">
          <span>{daily.length} days ago</span>
          <span>Today</span>
        </figcaption>
      </figure>
      )}

      <fieldset className="mt-5 border-t border-line pt-4" disabled={loading || !!error}>
        <legend className="sr-only">Top-up pack</legend>
        <p className="text-[13px] font-medium tracking-[-0.01em] text-ink" id={`${uid}-p`}>
          Top up
        </p>
        <div role="radiogroup" aria-labelledby={`${uid}-p`} className="mt-2 grid grid-cols-3 gap-1 rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {packs.map((p, i) => {
            const on = p.id === pick;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  radios.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setPick(p.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={cx(
                  "min-w-0 rounded-[9px] px-2.5 py-2 text-left outline-none transition-[box-shadow,background-color,transform] duration-200 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45",
                  on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/60",
                )}
              >
                <span className="block text-[14px] font-medium tracking-[-0.01em] tabular-nums text-ink">{num(p.credits)}</span>
                <span className="block whitespace-nowrap text-[12px] tabular-nums text-ink-2">{rp(p.price)}</span>
                <span className={cx("mt-0.5 block text-[11px] font-medium", on ? "text-brand" : "text-mute")}>{p.note ?? "\u00a0"}</span>
              </button>
            );
          })}
        </div>
        <Button variant="solid" className="mt-3 w-full" loading={state === "busy"} onClick={buy}>
          Buy {pack ? num(pack.credits) : ""} credits
        </Button>
        <p aria-live="polite" className={cx("mt-2 min-h-[18px] text-[12.5px]", state === "fail" ? "text-ink" : "text-mute")}>
          {state === "fail" && <span className="font-medium">Payment failed. </span>}
          {note}
        </p>

        {/* Auto-recharge: a plain switch with its own label. */}
        <div className="mt-2 flex items-center justify-between gap-4 rounded-[10px] bg-paper-2 px-3.5 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <div className="min-w-0">
            <p id={`${uid}-a`} className="text-[13px] font-medium text-ink">
              Auto-recharge
            </p>
            <p className="text-[12.5px] text-ink-2">
              {auto ? `Buys ${pack ? num(pack.credits) : ""} when you drop below ${num(rechargeBelow)}.` : "Off. You top up by hand."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={auto}
            aria-labelledby={`${uid}-a`}
            onClick={() => {
              setAuto(!auto);
              onAutoRechargeChange?.(!auto);
            }}
            className={cx(
              "relative h-6 w-10 shrink-0 rounded-full outline-none transition-[background-color] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45",
              auto ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
            )}
          >
            <span
              aria-hidden
              className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.25)] transition-transform duration-300 motion-reduce:transition-none"
              style={{ transform: auto ? "translateX(16px)" : "none", transitionTimingFunction: EASE }}
            />
          </button>
        </div>
      </fieldset>
    </section>
  );
}

export default CreditBalance;
