"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui220-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui220 * { animation: none !important } }
`;

export type Cycle = "monthly" | "yearly";

export interface SeatUpgradeOrder {
  seats: number;
  cycle: Cycle;
  /** Charged now, tax included. */
  dueToday: number;
  /** Charged at each renewal, tax included. */
  renewal: number;
}

export interface SeatUpgradeProps {
  /** Name of the plan being bought. */
  plan?: string;
  /** Seats on the current plan. The new count can't go below this. */
  currentSeats?: number;
  defaultSeats?: number;
  maxSeats?: number;
  /** Price per seat per month on monthly billing. */
  monthly?: number;
  /** Price per seat per month on yearly billing. */
  yearly?: number;
  defaultCycle?: Cycle;
  /** Share of the current period left, 0–1, used to prorate today's charge. */
  remaining?: number;
  /** Credit from the current plan, taken off today's charge. */
  credit?: number;
  /** Tax rate, e.g. 0.11. */
  taxRate?: number;
  taxLabel?: string;
  /** e.g. "14 Dec 2026". */
  renewsOn?: string;
  format?: (n: number) => string;
  /** Reject to show an error and keep the choices. */
  onConfirm?: (order: SeatUpgradeOrder) => Promise<void>;
  onCancel?: () => void;
  className?: string;
}

const rupiah = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * aui-220 · The checkout for a SaaS upgrade. Pick seats and a billing cycle and see what you pay today, prorated
 * and with credit and tax shown, next to what each renewal costs. Confirming shows progress in the button, then
 * a short summary of what changed.
 */
export function SeatUpgrade({
  plan = "Astabyte Team",
  currentSeats = 5,
  defaultSeats = 8,
  maxSeats = 200,
  monthly = 120000,
  yearly = 96000,
  defaultCycle = "yearly",
  remaining = 0.31,
  credit = 186000,
  taxRate = 0.11,
  taxLabel = "VAT 11%",
  renewsOn = "14 Dec 2026",
  format = rupiah,
  onConfirm = async () => wait(1200),
  onCancel,
  className,
}: SeatUpgradeProps) {
  const id = useId();
  const [seats, setSeats] = useState(Math.max(defaultSeats, currentSeats));
  const [draft, setDraft] = useState(String(Math.max(defaultSeats, currentSeats)));
  const [cycle, setCycle] = useState<Cycle>(defaultCycle);
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [seatError, setSeatError] = useState("");

  const perMonth = cycle === "yearly" ? yearly : monthly;
  const months = cycle === "yearly" ? 12 : 1;
  const periodPrice = seats * perMonth * months;
  const prorated = periodPrice * remaining;
  const subtotal = Math.max(0, prorated - credit);
  const tax = subtotal * taxRate;
  const dueToday = subtotal + tax;
  const renewal = periodPrice * (1 + taxRate);
  const saving = monthly > yearly ? Math.round((1 - yearly / monthly) * 100) : 0;

  const commit = (n: number) => {
    const v = Math.min(maxSeats, Math.max(currentSeats, Math.round(n)));
    setSeats(v);
    setDraft(String(v));
    setSeatError(n < currentSeats ? `You have ${currentSeats} members. Remove people first to go lower.` : n > maxSeats ? `Up to ${maxSeats} seats here. Contact sales for more.` : "");
  };

  const confirm = async () => {
    if (state === "busy") return;
    setState("busy");
    try {
      await onConfirm({ seats, cycle, dueToday, renewal });
      setState("done");
    } catch {
      setState("error");
    }
  };

  if (state === "done")
    return (
      <section role="status" className={cx("aui220 w-full max-w-[440px] p-6 text-ink", CARD, className)}>
        <style href="asta-checkout-aui-220" precedence="asta">
          {CSS}
        </style>
        <div style={{ animation: `aui220-in .4s ${EASE} both` }}>
          <span className="grid size-10 place-items-center rounded-full bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.16),transparent)] text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_5px_color-mix(in_srgb,var(--color-brand)_12%,transparent)]">
            <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
          <p className="mt-4 text-balance text-[17px] font-medium tracking-[-0.015em]">You&apos;re on {plan} with {seats} seats</p>
          <dl className="mt-4 grid grid-cols-2 gap-2">
            {[
              ["Charged today", format(dueToday)],
              [`Next, ${renewsOn}`, format(renewal)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[10px] bg-paper-2 px-3 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <dt className="truncate text-[12px] text-mute">{k}</dt>
                <dd className="mt-0.5 whitespace-nowrap text-[15px] font-medium tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-pretty text-[13px] leading-relaxed text-ink-2">
            Billed {cycle}. Invite your new teammates from Members.
          </p>
        </div>
      </section>
    );

  const row = (label: string, value: string, strong = false) => (
    <div className={cx("flex items-baseline justify-between gap-3", strong ? "text-[15px] font-medium text-ink" : "text-[13px] text-ink-2")}>
      <dt className="min-w-0">{label}</dt>
      <dd className="shrink-0 whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  );

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={cx(
        "aui220 w-full max-w-[440px] text-ink",
        CARD,
        className,
      )}
    >
      <style href="asta-checkout-aui-220" precedence="asta">
        {CSS}
      </style>
      <header className="border-b border-line p-5 sm:p-6">
        <h3 id={`${id}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em]">
          Upgrade to {plan}
        </h3>
        <p className="mt-1 text-pretty text-[13px] text-mute">
          You have {currentSeats} seats now. Changes apply right away.
        </p>
      </header>

      <div className="space-y-5 p-5 sm:p-6">
        {/* Billing cycle */}
        <fieldset className="grid grid-cols-2 gap-1 rounded-[12px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <legend className="sr-only">Billing cycle</legend>
          {(["monthly", "yearly"] as const).map((c) => (
            <label
              key={c}
              className={cx(
                "relative min-w-0 cursor-pointer rounded-[9px] px-3 py-2.5 transition-[box-shadow,background-color] duration-200 ease-[cubic-bezier(.16,1,.3,1)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                cycle === c ? "bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "hover:bg-paper/50",
              )}
            >
              <input type="radio" name={`${id}-cycle`} value={c} checked={cycle === c} onChange={() => setCycle(c)} className="sr-only" />
              <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[13px] font-medium capitalize">
                {c}
                {c === "yearly" && saving > 0 && <span className="rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] normal-case text-brand">Save {saving}%</span>}
              </span>
              <span className="mt-1 block whitespace-nowrap text-[14px] font-medium tabular-nums text-ink">{format(c === "yearly" ? yearly : monthly)}</span>
              <span className="block text-[12px] text-mute">per seat / month</span>
            </label>
          ))}
        </fieldset>

        {/* Seats */}
        <div>
          <label htmlFor={`${id}-seats`} className="text-[13px] font-medium">
            Seats
          </label>
          <div className="mt-1.5 flex items-center gap-3">
            <div className="flex h-10 items-center rounded-[9px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow] duration-150 focus-within:shadow-[0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]">
              <button
                type="button"
                aria-label="Remove a seat"
                disabled={seats <= currentSeats}
                onClick={() => commit(seats - 1)}
                className="grid h-full w-10 place-items-center rounded-l-[9px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:bg-paper-2 disabled:opacity-35"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M4 12h16" />
                </svg>
              </button>
              <input
                id={`${id}-seats`}
                name="seats"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={draft}
                aria-invalid={seatError ? true : undefined}
                aria-describedby={`${id}-seats-m`}
                onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
                onBlur={() => commit(Number(draft) || currentSeats)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commit(Number(draft) || currentSeats);
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    commit(seats + 1);
                  }
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    commit(seats - 1);
                  }
                }}
                className="h-full w-14 bg-transparent text-center text-[16px] font-medium tabular-nums text-ink outline-none sm:text-[14px]"
              />
              <button
                type="button"
                aria-label="Add a seat"
                disabled={seats >= maxSeats}
                onClick={() => commit(seats + 1)}
                className="grid h-full w-10 place-items-center rounded-r-[9px] text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:bg-paper-2 disabled:opacity-35"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M12 4v16" />
                  <path d="M4 12h16" />
                </svg>
              </button>
            </div>
            <span className={cx("rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums", seats > currentSeats ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
              {seats > currentSeats ? `+${seats - currentSeats} new` : "No new seats"}
            </span>
          </div>
          <p id={`${id}-seats-m`} className={cx("mt-1.5 text-pretty text-[12.5px] tabular-nums", seatError ? "font-medium text-ink" : "text-mute")} aria-live="polite">
            {seatError || `${format(perMonth * seats)} per month for ${seats} seats.`}
          </p>
        </div>

        {/* Summary */}
        <dl className="space-y-2 rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {row(`${seats} seats × ${months === 12 ? "12 months" : "1 month"}`, format(periodPrice))}
          {row(`Prorated, ${Math.round(remaining * 100)}% of period left`, format(prorated))}
          {credit > 0 && row("Credit from current plan", `− ${format(Math.min(credit, prorated))}`)}
          {row(taxLabel, format(tax))}
          <div className="!mt-3 border-t border-dashed border-[color-mix(in_srgb,var(--color-ink)_14%,transparent)] pt-3">{row("Due today", format(dueToday), true)}</div>
          <p className="text-pretty text-[12px] tabular-nums text-mute">
            Then {format(renewal)} every {cycle === "yearly" ? "year" : "month"} from {renewsOn}, tax included.
          </p>
        </dl>

        {state === "error" && (
          <p role="alert" className="flex gap-2 rounded-[10px] bg-paper-2 px-3 py-2.5 text-[12.5px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" style={{ animation: `aui220-in .3s ${EASE} both` }}>
            <svg viewBox="0 0 24 24" className="mt-px size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5" />
              <path d="M12 16.25h.01" />
            </svg>
            <span className="text-pretty">
              <span className="font-medium">Card declined, so nothing changed.</span> Update the card in Billing and try again.
            </span>
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button variant="ghost" onClick={onCancel}>
              Keep current plan
            </Button>
          )}
          <Button onClick={confirm} loading={state === "busy"} aria-busy={state === "busy" || undefined}>
            {state === "busy" ? "Upgrading…" : <span className="whitespace-nowrap tabular-nums">Upgrade and pay {format(dueToday)}</span>}
          </Button>
        </div>
      </div>
    </section>
  );
}

export default SeatUpgrade;
