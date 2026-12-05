"use client";

import { useEffect, useId, useRef, useState } from "react";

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
  <svg viewBox="0 0 16 16" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
);
const Dash = () => (
  <svg viewBox="0 0 16 16" className="mt-[3px] h-3.5 w-3.5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
    <path d="M4 8h8" />
  </svg>
);

const BTN =
  "inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-[14px] font-medium outline-none transition-[background-color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-55";
const SOLID = `${BTN} bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`;
const SOFT = `${BTN} bg-paper-2 text-ink hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))]`;
const QUIET = `${BTN} text-ink-2 hover:bg-paper-2 hover:text-ink`;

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
    <h2 ref={heading} id={hid} tabIndex={-1} className="text-[19px] font-normal leading-snug tracking-[-0.02em] text-ink outline-none">
      {text}
    </h2>
  );

  const errorLine = error && (
    <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-paper-2 px-3 py-2.5 text-[13px] text-ink">
      <span aria-hidden className="mt-px grid h-4 w-4 shrink-0 place-items-center rounded-full bg-ink text-[10px] font-bold text-paper">
        !
      </span>
      {error}
    </p>
  );

  return (
    <section
      aria-labelledby={hid}
      className={cx("aui087 w-full max-w-[600px] rounded-[14px] bg-paper p-5 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)] sm:p-7", className)}
    >
      <style href="asta-aui087" precedence="asta">{KEYFRAMES}</style>
      <div key={step} className="animate-[aui087-in_.4s_cubic-bezier(.16,1,.3,1)_both]">
        {step === "offer" && (
          <>
            <p className="text-[12.5px] font-medium text-mute">Cancel {current.name}</p>
            {H(`Keep your work on ${target.name} for ${money(target.price)} a month`)}
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-2">
              You save {money(save)} every month and nothing is deleted. Switch back to {current.name} whenever you like.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-[12px] bg-paper-2 p-3.5 sm:p-4">
                <p className="text-[12px] text-mute">Now</p>
                <p className="mt-0.5 text-[15px] font-medium">{current.name}</p>
                <p className="mt-2 text-[17px] font-medium tabular-nums tracking-[-0.02em] text-ink-2 sm:text-[20px]">{money(current.price)}</p>
                <p className="text-[12px] text-mute">per month</p>
              </div>
              <div className="relative rounded-[12px] bg-paper p-3.5 shadow-[inset_0_0_0_1.5px_var(--color-brand)] sm:p-4">
                <span className="absolute right-2.5 top-2.5 rounded-full bg-brand px-2 py-0.5 text-[11px] font-medium text-on-brand">Save {pct}%</span>
                <p className="text-[12px] text-mute">Offer</p>
                <p className="mt-0.5 text-[15px] font-medium">{target.name}</p>
                <p className="mt-2 text-[17px] font-medium tabular-nums tracking-[-0.02em] sm:text-[20px]">{money(target.price)}</p>
                <p className="text-[12px] text-mute">per month</p>
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[13px] font-medium">What changes on {target.name}</p>
              <ul className="mt-2 divide-y divide-line rounded-[10px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]">
                {keeps.map(({ now, then }) => {
                  const same = then === now;
                  return (
                    <li key={now} className="flex items-start gap-2.5 px-3.5 py-2.5 text-[13px]">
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
                      <span className={cx("shrink-0 text-[11.5px] font-medium", same ? "text-ink-2" : "text-ink")}>{same ? "Keep" : then ? "Less" : "Lose"}</span>
                    </li>
                  );
                })}
                {extra.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 px-3.5 py-2.5 text-[13px]">
                    <Tick />
                    <span className="flex-1">{f}</span>
                    <span className="shrink-0 text-[11.5px] font-medium text-ink-2">Keep</span>
                  </li>
                ))}
              </ul>
            </div>

            {errorLine}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <button type="button" className={QUIET} onClick={() => setStep("confirm")} disabled={!!busy}>
                Cancel {current.name} instead
              </button>
              <button type="button" className={SOLID} aria-busy={busy === "down"} disabled={!!busy} onClick={() => act("down", onDowngrade, "downgraded", "We couldn't switch your plan. Nothing changed, so try again.")}>
                {busy === "down" ? "Switching…" : `Switch to ${target.name}`}
              </button>
            </div>
          </>
        )}

        {step === "confirm" && (
          <>
            <p className="text-[12.5px] font-medium text-mute">Cancel {current.name}</p>
            {H(`Cancel ${current.name} at the end of this period?`)}
            <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px] text-ink-2">
              <li className="flex gap-2.5">
                <Tick />
                <span>
                  You keep everything until <span className="font-medium text-ink">{periodEnd}</span>. You won&apos;t be charged again.
                </span>
              </li>
              <li className="flex gap-2.5">
                <Dash />
                <span>After that, projects turn read-only. Your files stay, and you can export them any time.</span>
              </li>
              <li className="flex gap-2.5">
                <Dash />
                <span>Invited people lose access on the same day.</span>
              </li>
            </ul>
            {errorLine}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <button type="button" className={QUIET} onClick={() => setStep("offer")} disabled={!!busy}>
                Back to the offer
              </button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row">
                <button type="button" className={SOFT} disabled={!!busy} onClick={() => setStep("offer")}>
                  Keep {current.name}
                </button>
                <button type="button" className={SOLID} aria-busy={busy === "cancel"} disabled={!!busy} onClick={() => act("cancel", onCancel, "cancelled", "We couldn't cancel right now. You haven't been charged. Try again.")}>
                  {busy === "cancel" ? "Cancelling…" : `Cancel ${current.name}`}
                </button>
              </div>
            </div>
          </>
        )}

        {(step === "downgraded" || step === "cancelled") && (
          <div className="flex flex-col items-center py-4 text-center">
            <span className={cx("grid h-12 w-12 animate-[aui087-pop_.45s_.1s_cubic-bezier(.16,1,.3,1)_both] place-items-center rounded-full", step === "downgraded" ? "bg-brand text-on-brand" : "bg-paper-2 text-ink")}>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {step === "downgraded" ? <path d="m6 12.5 4 4 8-9" /> : <path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" />}
              </svg>
            </span>
            <div className="mt-4">{H(step === "downgraded" ? `You're on ${target.name} from ${periodEnd}` : `${current.name} ends on ${periodEnd}`)}</div>
            <p className="mt-1.5 max-w-[400px] text-[13.5px] leading-relaxed text-ink-2">
              {step === "downgraded"
                ? `You keep ${current.name} until then. After that you pay ${money(target.price)} a month. We emailed the details.`
                : "You keep full access until then and won't be charged again. We emailed a copy of this."}
            </p>
            {errorLine}
            {onUndo && (
              <button type="button" className={cx(SOFT, "mt-5")} aria-busy={busy === "undo"} disabled={!!busy} onClick={() => act("undo", onUndo, "offer", "We couldn't undo that. Try again in a moment.")}>
                {busy === "undo" ? "Undoing…" : step === "downgraded" ? `Stay on ${current.name}` : `Keep ${current.name}`}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default CancelDowngradeOffer;
