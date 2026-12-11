"use client";

import { useState } from "react";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { SegmentedControl } from "@/components/kit/segmented-control";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type Billing = "monthly" | "yearly";

export interface Plan {
  name: string;
  description: string;
  /** Price per month for each billing period. */
  price: Record<Billing, number>;
  features: string[];
  cta: { label: string; href: string };
  /** The recommended plan gets the raised card with a brand edge, and this as its badge. */
  highlight?: string;
}

export interface PricingProps {
  plans: Plan[];
  currency?: string;
  /** Badge next to "Yearly", e.g. "−20%". */
  saving?: string;
  defaultBilling?: Billing;
  className?: string;
}

const EASE = "ease-[cubic-bezier(.16,1,.3,1)]";
const KEYFRAMES = `@keyframes asta-pricing-in { from { opacity: 0; transform: translateY(5px) } }
@media (prefers-reduced-motion: reduce) { .asta-pricing-note { animation: none !important } }`;

/** One digit as a vertical strip of 0–9 that slides to the new value. */
function Digit({ d, delay }: { d: number; delay: number }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
      <span
        className={cx("absolute inset-x-0 top-0 flex flex-col transition-transform duration-700 motion-reduce:transition-none", EASE)}
        style={{ transform: `translateY(${-d * 10}%)`, transitionDelay: `${delay}ms` }}
      >
        {Array.from({ length: 10 }, (_, n) => (
          <span key={n} className="block h-[1em] text-center leading-[1em]">
            {n}
          </span>
        ))}
      </span>
    </span>
  );
}

/** A number whose digits roll, right to left, when it changes. Screen readers get the plain value. */
export function RollingNumber({ value, className = "" }: { value: number; className?: string }) {
  const digits = String(Math.max(0, Math.round(value))).split("").map(Number);
  return (
    <span className={cx("inline-flex tabular-nums", className)}>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="inline-flex">
        {digits.map((d, i) => (
          <Digit key={digits.length - i} d={d} delay={(digits.length - 1 - i) * 60} />
        ))}
      </span>
    </span>
  );
}

/** The monthly / yearly switch, with the saving as a badge on "Yearly". */
export function BillingSwitch({ value, onChange, saving }: { value: Billing; onChange: (b: Billing) => void; saving?: string }) {
  return (
    <SegmentedControl
      label="Billing period"
      size="sm"
      value={value}
      onChange={(v) => onChange(v as Billing)}
      segments={[
        { value: "monthly", label: "Monthly" },
        {
          value: "yearly",
          label: (
            <>
              Yearly
              {saving && (
                <Badge tone="accent" size="sm">
                  {saving}
                </Badge>
              )}
            </>
          ),
        },
      ]}
    />
  );
}

const Check = () => (
  <svg viewBox="0 0 24 24" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m4 12 5.5 5.5L20 7" />
  </svg>
);

/**
 * Plans with a monthly / yearly switch. Prices roll digit by digit to the new amount. The plans share one
 * tray, and the highlighted one is raised out of it with a brand edge. They stack below 540px of container
 * width (wrap it in `@container`).
 */
export function Pricing({ plans, currency = "$", saving, defaultBilling = "monthly", className }: PricingProps) {
  const [billing, setBilling] = useState<Billing>(defaultBilling);
  return (
    <div className={cx("flex w-full flex-col items-center gap-7", className)}>
      <style href="asta-pricing" precedence="asta">{KEYFRAMES}</style>
      <BillingSwitch value={billing} onChange={setBilling} saving={saving} />
      <div className="grid w-full rounded-[18px] bg-paper-2 p-1.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent)] @min-[540px]:my-2 @min-[540px]:grid-cols-3">
        {plans.map((p) => {
          const hi = !!p.highlight;
          const off = p.price.monthly - p.price.yearly;
          return (
            <div
              key={p.name}
              className={cx(
                "relative flex flex-col rounded-[12px] p-4 text-ink @min-[700px]:p-5",
                hi &&
                  "z-10 bg-paper bg-[image:linear-gradient(color-mix(in_srgb,var(--color-brand)_9%,transparent),transparent_55%)] shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1.5px_var(--color-brand),0_1px_2px_rgb(0_0_0/0.08),0_24px_48px_-20px_rgb(0_0_0/0.35)] @min-[540px]:-my-4 @min-[540px]:py-8 @min-[700px]:py-9",
              )}
            >
              <div className="flex min-h-6 items-center justify-between gap-2">
                <h3 className="text-[15px] font-medium tracking-[-0.01em]">{p.name}</h3>
                {hi && (
                  <Badge variant="solid" tone="accent" size="sm">
                    {p.highlight}
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-[13px] leading-snug text-mute @min-[540px]:min-h-9 @min-[700px]:min-h-0">{p.description}</p>
              <div className="mt-5 flex items-end gap-1.5">
                <span className="flex items-start font-medium leading-none tracking-[-0.04em]">
                  <span className="mr-0.5 mt-1 text-[20px] text-mute">{currency}</span>
                  <RollingNumber value={p.price[billing]} className="text-[44px]" />
                </span>
                <span className="pb-1 text-[12.5px] text-mute">/ month</span>
              </div>
              <p key={billing} className="asta-pricing-note mt-2 min-h-[18px] animate-[asta-pricing-in_.4s_cubic-bezier(.16,1,.3,1)_.15s_both] text-[12.5px] leading-[18px] text-mute">
                {p.price[billing] === 0 ? (
                  "Always free"
                ) : billing === "monthly" ? (
                  "Billed every month"
                ) : (
                  <>
                    {currency}
                    {p.price.yearly * 12} a year
                    {off > 0 && (
                      <span className="font-medium text-brand">
                        {" "}
                        · save {currency}
                        {off * 12}
                      </span>
                    )}
                  </>
                )}
              </p>
              <Button href={p.cta.href} variant={hi ? "accent" : "outline"} className="mt-5 w-full">
                {p.cta.label}
              </Button>
              <ul className="mt-5 flex flex-col gap-2.5 pt-5 shadow-[0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2 text-[13.5px] leading-snug text-ink-2">
                    <Check />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Pricing;
