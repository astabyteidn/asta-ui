"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui234-roll { from { opacity: 0; transform: translateY(40%) } }
@keyframes aui234-in { from { opacity: 0; transform: translateY(-3px) } }
@keyframes aui234-done { from { opacity: 0; transform: scale(.94) } }
@media (prefers-reduced-motion: reduce) { .aui234 * { animation: none !important; transition-duration: 0s !important } }`;

export interface UpgradePlan {
  name: string;
  /** Price per seat per month, billed monthly. */
  monthly: number;
  /** Price per seat per month, billed yearly. */
  yearly: number;
}

export interface UpgradePromo {
  code: string;
  /** Percent off the subtotal, 0–100. */
  percent: number;
}

export interface UpgradeOrder {
  cycle: "monthly" | "yearly";
  seats: number;
  promo?: string;
  /** What is charged today, tax included. */
  total: number;
}

export interface UpgradeSummaryProps {
  plan?: UpgradePlan;
  defaultSeats?: number;
  /** Fewest seats allowed, e.g. the people already in the workspace. */
  minSeats?: number;
  maxSeats?: number;
  defaultCycle?: "monthly" | "yearly";
  /** Money left on the current plan, taken off today's charge. */
  credit?: number;
  /** Tax rate, e.g. 0.11 for 11%. */
  taxRate?: number;
  currency?: string;
  locale?: string;
  /** When the next charge happens, already formatted. */
  renewsOn?: string;
  /** Check a code. Return the promo or null if it isn't valid. */
  onApplyPromo?: (code: string) => Promise<UpgradePromo | null>;
  /** Charge the card. Throw to show an error. */
  onConfirm?: (order: UpgradeOrder) => Promise<void> | void;
  className?: string;
}

const PLAN: UpgradePlan = { name: "Studio", monthly: 24, yearly: 20 };

/** Rolls a number in when it changes. */
function Roll({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cx("inline-flex overflow-hidden whitespace-nowrap", className)}>
      <span key={text} className="inline-block" style={{ animation: "aui234-roll .35s cubic-bezier(.16,1,.3,1) both" }}>
        {text}
      </span>
    </span>
  );
}

/**
 * aui-234 · The last step before an upgrade. Choose monthly or yearly, set the seats, add a promo code and see
 * every line of today's charge, credit and tax included, before you pay. The total rolls as it changes.
 */
export function UpgradeSummary({
  plan = PLAN,
  defaultSeats = 3,
  minSeats = 1,
  maxSeats = 200,
  defaultCycle = "yearly",
  credit = 0,
  taxRate = 0,
  currency = "USD",
  locale = "en-US",
  renewsOn,
  onApplyPromo,
  onConfirm,
  className,
}: UpgradeSummaryProps) {
  const uid = useId();
  const promoInput = useRef<HTMLInputElement>(null);
  const [cycle, setCycle] = useState(defaultCycle);
  const [seats, setSeats] = useState(Math.max(minSeats, defaultSeats));
  const [seatText, setSeatText] = useState(String(Math.max(minSeats, defaultSeats)));
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<UpgradePromo | null>(null);
  const [promoState, setPromoState] = useState<"idle" | "checking" | "bad">("idle");
  const [state, setState] = useState<"idle" | "paying" | "done" | "error">("idle");

  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: currency === "IDR" ? 0 : 2 }).format(n);
  const perSeat = cycle === "yearly" ? plan.yearly : plan.monthly;
  const months = cycle === "yearly" ? 12 : 1;
  const subtotal = perSeat * seats * months;
  const discount = promo ? Math.round(subtotal * promo.percent) / 100 : 0;
  const usedCredit = Math.min(credit, subtotal - discount);
  const taxable = subtotal - discount - usedCredit;
  const tax = Math.round(taxable * taxRate * 100) / 100;
  const total = taxable + tax;
  const save = plan.monthly > 0 ? Math.round((1 - plan.yearly / plan.monthly) * 100) : 0;

  const setSeatCount = (n: number) => {
    const v = Math.min(maxSeats, Math.max(minSeats, Math.round(n)));
    setSeats(v);
    setSeatText(String(v));
  };

  const apply = async (e: FormEvent) => {
    e.preventDefault();
    const c = code.trim().toUpperCase();
    if (!c) return promoInput.current?.focus();
    setPromoState("checking");
    try {
      const found = (await onApplyPromo?.(c)) ?? null;
      if (found) {
        setPromo(found);
        setCode("");
        setPromoState("idle");
      } else {
        setPromoState("bad");
        promoInput.current?.focus();
      }
    } catch {
      setPromoState("bad");
    }
  };

  const pay = async () => {
    setState("paying");
    try {
      await onConfirm?.({ cycle, seats, promo: promo?.code, total });
      setState("done");
    } catch {
      setState("error");
    }
  };

  const row = "flex items-baseline justify-between gap-3 text-[13px] [&>:first-child]:min-w-0 [&>:last-child]:shrink-0";

  if (state === "done")
    return (
      <div className={cx("aui234 w-full rounded-[14px] bg-paper p-6 text-center text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-8", className)} role="status" style={{ animation: "aui234-done .4s cubic-bezier(.16,1,.3,1) both" }}>
        <style href="asta-aui234" precedence="asta">{CSS}</style>
        <span aria-hidden className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand text-on-brand shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-brand)_14%,transparent),inset_0_1px_0_rgb(255_255_255/0.25)]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="m4 12 5.5 5.5L20 7" />
          </svg>
        </span>
        <p className="mt-4 text-balance text-[17px] font-medium tracking-[-0.02em]">You&apos;re on {plan.name}</p>
        <p className="mx-auto mt-1.5 max-w-[320px] text-pretty text-[13px] leading-relaxed text-mute">
          {money(total)} charged for {seats} seats, billed {cycle}. A receipt is on its way.
        </p>
      </div>
    );

  return (
    <section aria-labelledby={`${uid}-t`} className={cx("aui234 w-full overflow-hidden rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui234" precedence="asta">{CSS}</style>
      <div className="grid gap-5 p-5 sm:p-6">
        <div>
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
            Upgrade to {plan.name}
          </h3>
          <p className="mt-0.5 text-[13px] text-mute">Review today&apos;s charge before you pay.</p>
        </div>

        <fieldset>
          <legend className="mb-2 text-[12px] text-mute">Billing</legend>
          <div className="grid grid-cols-2 gap-1 rounded-[11px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {(["monthly", "yearly"] as const).map((c) => {
              const on = c === cycle;
              return (
                <label
                  key={c}
                  className={cx(
                    "relative cursor-pointer rounded-[8px] px-3 py-2.5 transition-[box-shadow,background-color] duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                    on ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/50",
                  )}
                >
                  <input type="radio" name={`${uid}-cycle`} value={c} checked={on} onChange={() => setCycle(c)} className="sr-only" />
                  <span className="flex items-center justify-between gap-2">
                    <span className={cx("text-[13.5px] font-medium tracking-[-0.01em]", on ? "text-ink" : "text-ink-2")}>{c === "monthly" ? "Monthly" : "Yearly"}</span>
                    {c === "yearly" && save > 0 && <span className="whitespace-nowrap rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-brand">Save {save}%</span>}
                  </span>
                  <span className="mt-0.5 block text-[12px] tabular-nums text-mute">{money(c === "yearly" ? plan.yearly : plan.monthly)} per seat a month</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-3">
          <label htmlFor={`${uid}-s`} className="text-[13.5px] font-medium tracking-[-0.01em] text-ink">
            Seats
            <span className="block text-[12px] font-normal text-mute">{minSeats > 1 ? `At least ${minSeats}, one per member` : "One per member"}</span>
          </label>
          <div className="flex items-center rounded-[10px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <button type="button" aria-label="Remove a seat" disabled={seats <= minSeats} onClick={() => setSeatCount(seats - 1)} className="grid h-8 w-8 place-items-center rounded-[8px] text-ink-2 outline-none transition-[background-color,color,box-shadow,transform] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-35">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 12h16" />
              </svg>
            </button>
            <input
              id={`${uid}-s`}
              type="text"
              inputMode="numeric"
              name="seats"
              autoComplete="off"
              value={seatText}
              onChange={(e) => setSeatText(e.target.value.replace(/\D/g, "").slice(0, 4))}
              onBlur={() => setSeatCount(Number(seatText) || minSeats)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setSeatCount(Number(seatText) || minSeats);
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  setSeatCount(seats + (e.key === "ArrowUp" ? 1 : -1));
                }
              }}
              className="h-8 w-11 rounded-[6px] bg-transparent text-center text-[16px] font-medium tabular-nums text-ink outline-none focus-visible:bg-paper sm:text-[14px]"
            />
            <button type="button" aria-label="Add a seat" disabled={seats >= maxSeats} onClick={() => setSeatCount(seats + 1)} className="grid h-8 w-8 place-items-center rounded-[8px] text-ink-2 outline-none transition-[background-color,color,box-shadow,transform] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-35">
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M12 4v16" />
                <path d="M4 12h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-5 grid grid-cols-[minmax(0,1fr)] gap-2.5 rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:mx-6">
        <div className={row}>
          <span className="text-ink-2">
            {plan.name} × {seats} {seats === 1 ? "seat" : "seats"} × {months} {months === 1 ? "month" : "months"}
          </span>
          <Roll text={money(subtotal)} className="tabular-nums text-ink" />
        </div>
        {promo && (
          <div className={row} style={{ animation: "aui234-in .3s cubic-bezier(.16,1,.3,1) both" }}>
            <span className="flex items-center gap-1.5 text-ink-2">
              Promo <span className="rounded-[6px] px-1.5 py-0.5 font-mono text-[11.5px] text-ink bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">{promo.code}</span> {promo.percent}% off
              <button type="button" onClick={() => setPromo(null)} aria-label={`Remove promo ${promo.code}`} className="grid h-6 w-6 place-items-center rounded-[5px] text-mute outline-none hover:bg-paper hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
                  <path d="m5 5 14 14" />
                  <path d="M19 5 5 19" />
                </svg>
              </button>
            </span>
            <Roll text={`− ${money(discount)}`} className="tabular-nums text-brand" />
          </div>
        )}
        {usedCredit > 0 && (
          <div className={row}>
            <span className="text-ink-2">Credit for unused time on your current plan</span>
            <span className="whitespace-nowrap tabular-nums text-ink">− {money(usedCredit)}</span>
          </div>
        )}
        {taxRate > 0 && (
          <div className={row}>
            <span className="text-ink-2">Tax ({Math.round(taxRate * 100)}%)</span>
            <Roll text={money(tax)} className="tabular-nums text-ink" />
          </div>
        )}
        <div className="mt-1.5 flex items-end justify-between gap-3 border-t border-line pt-3.5">
          <span className="pb-0.5 text-[13.5px] font-medium">Due today</span>
          <Roll text={money(total)} className="text-[28px] font-medium leading-none tabular-nums tracking-[-0.035em]" />
        </div>
        <p className="text-right text-[12px] tabular-nums text-mute">
          Then {money(perSeat * seats * months * (1 + taxRate))} {cycle === "yearly" ? "a year" : "a month"}
          {renewsOn && ` from ${renewsOn}`}. Cancel any time.
        </p>

        {!promo && onApplyPromo && (
          <form onSubmit={apply} className="mt-1">
            <label htmlFor={`${uid}-p`} className="text-[12px] text-mute">
              Promo code
            </label>
            <div className="mt-1 flex gap-1.5">
              <input
                ref={promoInput}
                id={`${uid}-p`}
                type="text"
                name="promo"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (promoState === "bad") setPromoState("idle");
                }}
                aria-invalid={promoState === "bad" || undefined}
                aria-describedby={promoState === "bad" ? `${uid}-pe` : undefined}
                placeholder="STUDIO10"
                className={cx(
                  "h-9 min-w-0 flex-1 rounded-[8px] bg-paper px-3 font-mono text-[16px] uppercase text-ink outline-none transition-[box-shadow] duration-150 placeholder:normal-case placeholder:text-mute sm:text-[13px]",
                  promoState === "bad" ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]",
                )}
              />
              <Button type="submit" size="sm" variant="outline" loading={promoState === "checking"} className="!h-9">
                Apply code
              </Button>
            </div>
            {promoState === "bad" && (
              <p id={`${uid}-pe`} className="mt-1 text-[12px] font-medium text-ink" style={{ animation: "aui234-in .3s cubic-bezier(.16,1,.3,1) both" }}>
                ! That code isn&apos;t valid or has expired. Check the spelling.
              </p>
            )}
          </form>
        )}
      </div>

      <div className="grid gap-2.5 p-5 sm:p-6">
        <Button size="lg" variant="accent" loading={state === "paying"} onClick={pay} className="w-full">
          Pay {money(total)} and upgrade
        </Button>
        <p className="min-h-[18px] text-center text-[12px]" aria-live="polite">
          {state === "error" ? <span className="font-medium text-ink">! The payment didn&apos;t go through. Check your card and try again.</span> : <span className="text-mute">Charged to your default card.</span>}
        </p>
      </div>
    </section>
  );
}

export default UpgradeSummary;
