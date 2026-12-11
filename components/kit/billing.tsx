"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Meter } from "@/components/kit/meter";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-billing-roll { from { opacity: 0; transform: translateY(55%) } }
@keyframes asta-billing-in { from { opacity: 0; transform: translateY(-4px) } }
@media (prefers-reduced-motion: reduce) { .asta-billing-a { animation: none !important } }`;

export interface BillingPlan {
  id: string;
  name: string;
  /** Price per month. */
  price: number;
  /** One short line, e.g. "For small teams". */
  blurb?: string;
  features?: string[];
}

export interface BillingUsage {
  label: string;
  value: number;
  max: number;
  format?: (n: number) => string;
}

export interface BillingInvoice {
  id: string;
  /** Already formatted. */
  date: string;
  amount: number;
  status: "paid" | "due" | "failed";
  href?: string;
}

export interface BillingProps {
  plans: BillingPlan[];
  currentPlan: string;
  /** Already formatted renewal date, e.g. "Dec 1, 2026". */
  renewsOn: string;
  /** Days left in the period and its length, for the proration preview. */
  daysLeft?: number;
  periodDays?: number;
  usage?: BillingUsage[];
  /** Card on file. Leave the network out; the last four digits and expiry are enough. */
  card?: { last4: string; expires: string; holder?: string };
  invoices?: BillingInvoice[];
  currency?: string;
  locale?: string;
  /** Resolve to switch plans, throw to stay. */
  onChangePlan?: (id: string) => Promise<void> | void;
  onUpdateCard?: () => void;
  className?: string;
}

/** A number that rolls up into place when it changes. */
function Roll({ children }: { children: string }) {
  return (
    <span className="inline-flex overflow-hidden align-bottom" aria-live="polite">
      <span key={children} className="asta-billing-a inline-block animate-[asta-billing-roll_.45s_cubic-bezier(.16,1,.3,1)_both] tabular-nums">
        {children}
      </span>
    </span>
  );
}

function Group({ title, hint, children, aside }: { title: string; hint?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="grid gap-3 py-6 first:pt-0 @min-[720px]:grid-cols-[220px_1fr] @min-[720px]:gap-10">
      <div className="flex items-start justify-between gap-3 @min-[720px]:block">
        <div>
          <h3 className="text-[14px] font-medium tracking-[-0.01em]">{title}</h3>
          {hint && <p className="mt-1 text-[12.5px] leading-relaxed text-mute">{hint}</p>}
        </div>
        {aside && <div className="@min-[720px]:mt-3">{aside}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const HAIR = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]";
const STATUS = { paid: ["neutral", "Paid"], due: ["accent", "Due"], failed: ["danger", "Failed"] } as const;

/**
 * A billing settings page: the current plan with its renewal date, a plan picker that previews the prorated amount
 * due today (the numbers roll as you pick), usage meters, the card on file and past invoices. Laid out as grouped
 * rows that use the full width, with titles on the left once the container is wide enough.
 */
export function Billing({ plans, currentPlan, renewsOn, daysLeft = 0, periodDays = 30, usage = [], card, invoices = [], currency = "USD", locale = "en-US", onChangePlan, onUpdateCard, className }: BillingProps) {
  const [current, setCurrent] = useState(currentPlan);
  const [pick, setPick] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  // Two formatters, built once: whole amounts and amounts with cents.
  const money = useMemo(() => {
    const whole = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 0 });
    const cents = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 });
    return (n: number) => (n % 1 ? cents : whole).format(n);
  }, [locale, currency]);

  const cur = plans.find((p) => p.id === current) ?? plans[0];
  const next = pick ? plans.find((p) => p.id === pick) : undefined;
  const share = periodDays ? daysLeft / periodDays : 0;
  const credit = Math.round(cur.price * share * 100) / 100;
  const charge = next ? Math.round(next.price * share * 100) / 100 : 0;
  const today = Math.max(0, Math.round((charge - credit) * 100) / 100);
  const upgrade = next ? next.price > cur.price : false;

  const confirm = async () => {
    if (!next || saving) return;
    setSaving(true);
    try {
      await onChangePlan?.(next.id);
      setCurrent(next.id);
      setDone(`You're on ${next.name} now.`);
      setPick(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={cx("@container w-full text-ink", className)}>
      <style href="asta-billing" precedence="asta">{KEYFRAMES}</style>
      <div className="flex flex-col [&>section+section]:shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
        <Group title="Plan" hint={`Renews on ${renewsOn}. Change any time; we prorate the rest of the month.`}>
          <div role="radiogroup" aria-label="Plan" className="grid gap-2 @min-[560px]:grid-cols-3">
            {plans.map((p) => {
              const isCur = p.id === current;
              const on = (pick ?? current) === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setPick(isCur ? null : p.id);
                    setDone(null);
                  }}
                  className={cx(
                    "group/plan relative flex flex-col gap-1 rounded-[12px] p-4 text-left outline-none transition-[box-shadow,background-color,transform] duration-200 ease-out active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-brand/50 motion-reduce:active:scale-100",
                    on
                      ? "bg-[color-mix(in_srgb,var(--color-brand)_9%,var(--color-paper))] shadow-[inset_0_0_0_1.5px_var(--color-brand),0_10px_24px_-14px_color-mix(in_srgb,var(--color-brand)_55%,transparent)]"
                      : cx(HAIR, "hover:bg-ink/4"),
                  )}
                >
                  <span className="flex h-5 items-center justify-between gap-2">
                    <span className="text-[13.5px] font-medium">{p.name}</span>
                    {isCur && (
                      <Badge size="sm" tone="accent">
                        Current
                      </Badge>
                    )}
                  </span>
                  <span className="text-[22px] font-medium tracking-[-0.03em] tabular-nums">
                    {money(p.price)}
                    <span className="text-[12.5px] font-normal tracking-normal text-mute"> /mo</span>
                  </span>
                  {p.blurb && <span className="text-[12px] text-mute">{p.blurb}</span>}
                  {p.features && (
                    <ul className="mt-2 flex flex-col gap-1 text-[12px] text-ink-2">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-1.5">
                          <svg viewBox="0 0 24 24" className="mt-[3px] h-3 w-3 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="m4 12 5.5 5.5L20 7" />
                          </svg>
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}
                </button>
              );
            })}
          </div>

          {next ? (
            <div key="preview" className="asta-billing-a mt-3 flex animate-[asta-billing-in_.35s_cubic-bezier(.16,1,.3,1)_both] flex-col gap-4 rounded-[12px] bg-[color-mix(in_srgb,var(--color-brand)_7%,transparent)] p-4">
              <dl className="grid flex-1 grid-cols-3 gap-3 text-[12px]">
                <div>
                  <dt className="text-mute">{next.name}, {daysLeft} days</dt>
                  <dd className="mt-0.5 text-[14px] font-medium">
                    <Roll>{money(charge)}</Roll>
                  </dd>
                </div>
                <div>
                  <dt className="text-mute">Unused {cur.name}</dt>
                  <dd className="mt-0.5 text-[14px] font-medium">
                    <Roll>{`−${money(credit)}`}</Roll>
                  </dd>
                </div>
                <div>
                  <dt className="text-mute">{upgrade ? "Due today" : "Credit"}</dt>
                  <dd className="mt-0.5 text-[14px] font-medium text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]">
                    <Roll>{upgrade ? money(today) : money(Math.max(0, credit - charge))}</Roll>
                  </dd>
                </div>
              </dl>
              <div className="flex justify-end gap-2 @max-[559px]:[&>*]:flex-1">
                <Button size="sm" variant="ghost" onClick={() => setPick(null)}>
                  Cancel
                </Button>
                <Button size="sm" variant="accent" loading={saving} onClick={confirm}>
                  {upgrade ? `Upgrade to ${next.name}` : `Switch to ${next.name}`}
                </Button>
              </div>
            </div>
          ) : (
            <p className="mt-3 h-5 text-[12.5px] text-mute" aria-live="polite">
              {done ?? `${cur.name} · ${money(cur.price)} a month · next charge on ${renewsOn}`}
            </p>
          )}
        </Group>

        {usage.length > 0 && (
          <Group title="Usage" hint="This billing period. Limits reset on renewal.">
            <div className={cx("rounded-[12px] p-px", HAIR)}>
              <div className="grid gap-px overflow-hidden rounded-[11px] bg-[color-mix(in_srgb,var(--color-ink)_9%,var(--color-paper))] @min-[560px]:grid-cols-2">
              {usage.map((u, i) => (
                // The meters fill one after the other.
                <div key={u.label} style={{ ["--d" as string]: `${i * 110}ms` }} className="bg-paper p-4 [&_.asta-meter-a]:[animation-delay:var(--d)] [&_[role=meter]]:h-2">
                  <Meter label={u.label} value={u.value} max={u.max} format={u.format} size="sm" />
                </div>
              ))}
              </div>
            </div>
          </Group>
        )}

        {card && (
          <Group title="Payment method" hint="Charged on each renewal.">
            <div className={cx("flex items-center gap-3.5 rounded-[12px] px-4 py-3", HAIR)}>
              {/* A little card: chip, number and a sheen. */}
              <span
                aria-hidden
                className="relative flex h-10 w-[62px] shrink-0 items-end justify-end overflow-hidden rounded-[7px] bg-brand bg-[image:linear-gradient(135deg,rgb(255_255_255/0.28),transparent_55%)] px-1.5 pb-1 text-[9px] font-medium leading-none tracking-[0.04em] tabular-nums text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_2px_6px_-2px_rgb(0_0_0/0.4)]"
              >
                <span className="absolute left-1.5 top-2 h-2 w-2.5 rounded-[2px] bg-current opacity-55" />
                <span className="absolute -right-3 -top-4 h-9 w-9 rounded-full bg-current opacity-10" />
                {card.last4}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium">Card ending {card.last4}</span>
                <span className="block truncate text-[12px] text-mute">
                  Expires {card.expires}
                  {card.holder ? ` · ${card.holder}` : ""}
                </span>
              </span>
              {onUpdateCard && (
                <Button size="xs" variant="outline" onClick={onUpdateCard}>
                  Update
                </Button>
              )}
            </div>
          </Group>
        )}

        {invoices.length > 0 && (
          <Group title="Invoices" hint="Download any invoice as a PDF.">
            <ul className="flex flex-col [&>li+li]:shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
              {invoices.map((inv) => (
                <li key={inv.id} className="group/inv flex h-12 items-center gap-3 text-[13.5px] @max-[420px]:gap-2">
                  <span className="w-[100px] shrink-0 tabular-nums @max-[420px]:w-auto">{inv.date}</span>
                  <span className="hidden min-w-0 flex-1 truncate text-[12.5px] tabular-nums text-mute @min-[480px]:block">{inv.id}</span>
                  <span className="ml-auto font-medium tabular-nums @min-[480px]:ml-0">{money(inv.amount)}</span>
                  <span className="flex w-16 shrink-0 justify-end">
                    <Badge size="sm" tone={STATUS[inv.status][0]}>
                      {STATUS[inv.status][1]}
                    </Badge>
                  </span>
                  {inv.href ? (
                    <a href={inv.href} aria-label={`Download ${inv.id}`} className="-mr-2 grid h-8 w-8 shrink-0 place-items-center rounded-md text-mute outline-none transition-colors hover:bg-ink/6 hover:text-ink pointer-coarse:h-11 pointer-coarse:w-11 focus-visible:ring-2 focus-visible:ring-brand/50">
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M12 3.5V15" />
                        <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
                        <path d="M5 20.5h14" />
                      </svg>
                    </a>
                  ) : (
                    <span className="-mr-2 w-8 shrink-0" />
                  )}
                </li>
              ))}
            </ul>
          </Group>
        )}
      </div>
    </div>
  );
}

export default Billing;
