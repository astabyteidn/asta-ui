"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui087-in { from { opacity: 0; transform: translateY(8px) } }
@keyframes aui087-pop { from { opacity: 0; transform: scale(.92) } }
@media (prefers-reduced-motion: reduce) { .aui087, .aui087 * { animation: none !important; transition: none !important } }`;

export interface DowngradePlan {
  name: string;
  /** Price per month. */
  price: number;
  /** What the plan includes, in plain words. The two lists are compared line by line. */
  features: string[];
}

export type DowngradeStep = "offer" | "confirm" | "downgraded" | "cancelled";

export interface CancelDowngradeOfferProps {
  /** The plan they are on now. */
  current?: DowngradePlan;
  /** The cheaper plan offered instead of cancelling. */
  target?: DowngradePlan;
  /** Already formatted, e.g. "Jan 4, 2027". When the paid period ends. */
  periodEnd?: string;
  currency?: string;
  locale?: string;
  /** Resolve once the plan is switched, reject to show an error. */
  onDowngrade?: () => Promise<void> | void;
  /** Resolve once the plan is cancelled, reject to show an error. */
  onCancel?: () => Promise<void> | void;
  /** Shows "Undo" on the done screens. */
  onUndo?: () => Promise<void> | void;
  /** Start on another step, e.g. "cancelled". */
  defaultStep?: DowngradeStep;
  className?: string;
}

const PRO: DowngradePlan = { name: "Pro", price: 1_490_000, features: ["Unlimited projects", "15 seats", "Custom domains", "Version history, 1 year", "Priority support"] };
const STARTER: DowngradePlan = { name: "Starter", price: 390_000, features: ["Unlimited projects", "3 seats", "Custom domains", "Version history, 30 days"] };

const Tick = () => (
  <svg viewBox="0 0 24 24" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m4 12 5.5 5.5L20 7" />
  </svg>
);
const Dash = () => (
  <svg viewBox="0 0 16 16" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
    <path d="M4 8h8" />
  </svg>
);

const Eyebrow = ({ children }: { children: ReactNode }) => <p className="text-[12px] font-medium text-mute">{children}</p>;
const Tag = ({ tone, children }: { tone: "keep" | "change"; children: ReactNode }) => (
  <span
    className={cx(
      "mt-px shrink-0 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium",
      tone === "keep" ? "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" : "bg-ink text-paper",
    )}
  >
    {children}
  </span>
);

const CARD = "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const WELL = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";
const KEY = "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

/**
 * A cancel screen that offers a cheaper plan first. Both plans sit side by side with the monthly saving, and a
 * list says line by line what stays and what goes. Cancelling is still one clear button, followed by one honest
 * confirm that says when access ends.
 */
export function CancelDowngradeOffer({ current = PRO, target = STARTER, periodEnd = "Jan 4, 2027", currency = "IDR", locale = "id-ID", onDowngrade, onCancel, onUndo, defaultStep = "offer", className }: CancelDowngradeOfferProps) {
  const [step, setStep] = useState<DowngradeStep>(defaultStep);
  const [busy, setBusy] = useState<"down" | "cancel" | "undo" | null>(null);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const hid = useId();

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: currency === "IDR" ? 0 : 2 }).format(n);
  const save = current.price - target.price;
  const pct = current.price > 0 ? Math.round((save / current.price) * 100) : 0;
  // Line up both lists: what Starter keeps, then what it drops.
  const keeps = current.features.map((f, i) => ({ now: f, then: target.features[i] }));
  const extra = target.features.slice(current.features.length);

  const act = async (kind: "down" | "cancel" | "undo", fn: (() => Promise<void> | void) | undefined, next: DowngradeStep, fail: string) => {
    setBusy(kind);
    setError("");
    try {
      await fn?.();
      setStep(next);
    } catch {
      setError(fail);
    } finally {
      setBusy(null);
    }
  };

  const H = (text: string) => (
    <h2 ref={heading} id={hid} tabIndex={-1} className="mt-1 text-balance text-[20px] font-medium leading-[1.25] tracking-[-0.025em] text-ink outline-none sm:text-[22px]">
      {text}
    </h2>
  );

  const errorLine = error && (
    <p role="alert" className="mt-5 flex items-start gap-2.5 rounded-[10px] bg-paper-2 px-3.5 py-3 text-[13px] leading-relaxed text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
      <span aria-hidden className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-semibold text-paper">
        !
      </span>
      {error}
    </p>
  );

  return (
    <section
      aria-labelledby={hid}
      className={cx("aui087 w-full max-w-[560px] rounded-[14px] bg-paper p-5 text-ink sm:p-7", CARD, className)}
    >
      <style href="asta-aui087" precedence="asta">{KEYFRAMES}</style>
      <div key={step} className="animate-[aui087-in_.4s_cubic-bezier(.16,1,.3,1)_both]">
        {step === "offer" && (
          <>
            <Eyebrow>Cancel {current.name}</Eyebrow>
            {H(`Keep your work on ${target.name} for ${money(target.price)} a month`)}
            <p className="mt-2 text-pretty text-[13.5px] leading-relaxed text-ink-2">
              You save {money(save)} every month and nothing is deleted. Switch back to {current.name} whenever you like.
            </p>

            <div className={cx("mt-6 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1.5 rounded-[12px] bg-paper-2 p-1.5", WELL)}>
              <div className="p-3 sm:p-3.5">
                <p className="text-[12px] text-mute">Now</p>
                <p className="mt-0.5 truncate text-[14px] font-medium tracking-[-0.01em] text-ink-2">{current.name}</p>
                <p className="mt-3 whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.03em] text-ink-2 tabular-nums line-through decoration-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] sm:text-[22px]">{money(current.price)}</p>
                <p className="mt-1.5 text-[12px] text-mute">per month</p>
              </div>
              <div className={cx("relative rounded-[9px] p-3 sm:p-3.5", KEY)}>
                <span className="absolute right-2.5 top-2.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-brand">−{pct}%</span>
                <p className="text-[12px] text-brand">Offer</p>
                <p className="mt-0.5 truncate pr-12 text-[14px] font-medium tracking-[-0.01em]">{target.name}</p>
                <p className="mt-3 whitespace-nowrap text-[18px] font-medium leading-none tracking-[-0.03em] tabular-nums sm:text-[22px]">{money(target.price)}</p>
                <p className="mt-1.5 whitespace-nowrap text-[12px] text-mute tabular-nums">Save {money(save)}/mo</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-[12px] text-mute">What changes on {target.name}</p>
              <ul className="mt-2 flex flex-col">
                {keeps.map(({ now, then }) => {
                  const same = then === now;
                  return (
                    <li key={now} className="flex items-start gap-2.5 border-b border-line py-2.5 text-[13.5px] last:border-0">
                      {same ? <Tick /> : <Dash />}
                      <span className="min-w-0 flex-1">
                        {same ? (
                          <span className="text-ink">{now}</span>
                        ) : then ? (
                          <>
                            <span className="text-ink">{then}</span>
                            <span className="text-mute"> instead of {now.toLowerCase()}</span>
                          </>
                        ) : (
                          <span className="text-ink-2">{now}</span>
                        )}
                      </span>
                      <Tag tone={same ? "keep" : "change"}>{same ? "Keep" : then ? "Less" : "Lose"}</Tag>
                    </li>
                  );
                })}
                {extra.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 border-b border-line py-2.5 text-[13.5px] last:border-0">
                    <Tick />
                    <span className="flex-1">{f}</span>
                    <Tag tone="keep">Keep</Tag>
                  </li>
                ))}
              </ul>
            </div>

            {errorLine}
            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <Button variant="ghost" onClick={() => setStep("confirm")} disabled={!!busy}>
                Cancel {current.name} instead
              </Button>
              <Button variant="solid" loading={busy === "down"} disabled={!!busy} onClick={() => act("down", onDowngrade, "downgraded", "We couldn't switch your plan. Nothing changed, so try again.")}>
                Switch to {target.name}
              </Button>
            </div>
          </>
        )}

        {step === "confirm" && (
          <>
            <Eyebrow>Cancel {current.name}</Eyebrow>
            {H(`Cancel ${current.name} at the end of this period?`)}
            <ul className={cx("mt-5 flex flex-col gap-3 rounded-[10px] bg-paper-2 p-4 text-[13.5px] leading-relaxed text-ink-2", WELL)}>
              <li className="flex gap-2.5">
                <Tick />
                <span className="text-pretty">
                  You keep everything until <span className="whitespace-nowrap font-medium text-ink">{periodEnd}</span>. You won&apos;t be charged again.
                </span>
              </li>
              <li className="flex gap-2.5">
                <Dash />
                <span className="text-pretty">After that, projects turn read-only. Your files stay, and you can export them any time.</span>
              </li>
              <li className="flex gap-2.5">
                <Dash />
                <span className="text-pretty">Invited people lose access on the same day.</span>
              </li>
            </ul>
            {errorLine}
            <div className="mt-6 flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <Button variant="ghost" onClick={() => setStep("offer")} disabled={!!busy}>
                Back to the offer
              </Button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <Button variant="outline" disabled={!!busy} onClick={() => setStep("offer")}>
                  Keep {current.name}
                </Button>
                <Button variant="solid" loading={busy === "cancel"} disabled={!!busy} onClick={() => act("cancel", onCancel, "cancelled", "We couldn't cancel right now. You haven't been charged. Try again.")}>
                  Cancel {current.name}
                </Button>
              </div>
            </div>
          </>
        )}

        {(step === "downgraded" || step === "cancelled") && (
          <div className="flex flex-col items-center py-5 text-center">
            <span
              className={cx(
                "grid h-12 w-12 animate-[aui087-pop_.45s_.1s_cubic-bezier(.16,1,.3,1)_both] place-items-center rounded-full",
                step === "downgraded"
                  ? "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_6px_color-mix(in_srgb,var(--color-brand)_12%,transparent),0_6px_16px_-6px_color-mix(in_srgb,var(--color-brand)_60%,transparent)]"
                  : cx("bg-paper-2 text-ink", WELL),
              )}
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {step === "downgraded" ? <path d="m6 12.5 4 4 8-9" /> : <path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" />}
              </svg>
            </span>
            <div className="mt-5">{H(step === "downgraded" ? `You're on ${target.name} from ${periodEnd}` : `${current.name} ends on ${periodEnd}`)}</div>
            <p className="mt-2 max-w-[400px] text-pretty text-[13.5px] leading-relaxed text-ink-2">
              {step === "downgraded"
                ? `You keep ${current.name} until then. After that you pay ${money(target.price)} a month. We emailed the details.`
                : "You keep full access until then and won't be charged again. We emailed a copy of this."}
            </p>
            {errorLine}
            {onUndo && (
              <Button variant="outline" className="mt-6" loading={busy === "undo"} disabled={!!busy} onClick={() => act("undo", onUndo, "offer", "We couldn't undo that. Try again in a moment.")}>
                {step === "downgraded" ? `Stay on ${current.name}` : `Keep ${current.name}`}
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default CancelDowngradeOffer;
