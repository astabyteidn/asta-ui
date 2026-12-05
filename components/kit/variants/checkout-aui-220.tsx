"use client";

import { useId, useState } from "react";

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
      <section role="status" className={cx("aui220 w-full max-w-[440px] rounded-[14px] bg-paper p-6 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className)}>
        <style href="asta-checkout-aui-220" precedence="asta">
          {CSS}
        </style>
        <div style={{ animation: `aui220-in .4s ${EASE} both` }}>
          <span className="grid size-10 place-items-center rounded-full bg-brand text-on-brand">
            <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
          <p className="mt-4 text-[17px] font-medium tracking-[-0.015em]">You&apos;re on {plan} with {seats} seats</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">
            We charged {format(dueToday)} today. Next invoice: {format(renewal)} on {renewsOn}, billed {cycle}. Invite your new teammates from Members.
          </p>
        </div>
      </section>
    );

  const row = (label: string, value: string, strong = false) => (
    <div className={cx("flex items-baseline justify-between gap-3", strong ? "text-[14px] font-medium text-ink" : "text-[13px] text-ink-2")}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={cx(
        "aui220 w-full max-w-[440px] rounded-[14px] bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]",
        className,
      )}
    >
      <style href="asta-checkout-aui-220" precedence="asta">
        {CSS}
      </style>
      <header className="border-b border-line p-5">
        <h3 id={`${id}-t`} className="text-[16px] font-medium tracking-[-0.015em]">
          Upgrade to {plan}
        </h3>
        <p className="mt-1 text-[13px] text-ink-2">
          You have {currentSeats} seats now. Changes apply right away.
        </p>
      </header>

      <div className="space-y-5 p-5">
        {/* Billing cycle */}
        <fieldset className="grid grid-cols-2 gap-2">
          <legend className="sr-only">Billing cycle</legend>
          {(["monthly", "yearly"] as const).map((c) => (
            <label
              key={c}
              className={cx(
                "relative cursor-pointer rounded-[10px] p-3 transition-[box-shadow,background-color] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                cycle === c ? "shadow-[inset_0_0_0_1.5px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] hover:bg-paper-2",
              )}
            >
              <input type="radio" name={`${id}-cycle`} value={c} checked={cycle === c} onChange={() => setCycle(c)} className="sr-only" />
              <span className="flex items-center justify-between gap-2 text-[13px] font-medium capitalize">
                {c}
                {c === "yearly" && saving > 0 && <span className="rounded-[5px] bg-brand/10 px-1.5 py-px text-[11px] text-brand">Save {saving}%</span>}
              </span>
              <span className="mt-1 block text-[12.5px] tabular-nums text-ink-2">
                {format(c === "yearly" ? yearly : monthly)} <span className="text-mute">/ seat / month</span>
              </span>
            </label>
          ))}
        </fieldset>

        {/* Seats */}
        <div>
          <label htmlFor={`${id}-seats`} className="text-[13px] font-medium">
            Seats
          </label>
          <div className="mt-1.5 flex items-center gap-3">
            <div className="flex h-10 items-center rounded-lg shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] focus-within:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]">
              <button
                type="button"
                aria-label="Remove a seat"
                disabled={seats <= currentSeats}
                onClick={() => commit(seats - 1)}
                className="grid h-full w-10 place-items-center rounded-l-lg text-ink-2 outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:bg-paper-2 disabled:opacity-35"
              >
                −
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
                className="grid h-full w-10 place-items-center rounded-r-lg text-ink-2 outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:bg-paper-2 disabled:opacity-35"
              >
                +
              </button>
            </div>
            <span className="text-[12.5px] text-mute">
              {seats > currentSeats ? `+${seats - currentSeats} new` : "No new seats"}
            </span>
          </div>
          <p id={`${id}-seats-m`} className={cx("mt-1.5 text-[12.5px]", seatError ? "font-medium text-ink" : "text-mute")} aria-live="polite">
            {seatError || `${format(perMonth * seats)} per month for ${seats} seats.`}
          </p>
        </div>

        {/* Summary */}
        <dl className="space-y-1.5 rounded-[10px] bg-paper-2 p-4">
          {row(`${seats} seats × ${months === 12 ? "12 months" : "1 month"}`, format(periodPrice))}
          {row(`Prorated, ${Math.round(remaining * 100)}% of period left`, format(prorated))}
          {credit > 0 && row("Credit from current plan", `− ${format(Math.min(credit, prorated))}`)}
          {row(taxLabel, format(tax))}
          <div className="!mt-2.5 border-t border-line pt-2.5">{row("Due today", format(dueToday), true)}</div>
          <p className="text-[12px] text-mute">
            Then {format(renewal)} every {cycle === "yearly" ? "year" : "month"} from {renewsOn}, tax included.
          </p>
        </dl>

        {state === "error" && (
          <p role="alert" className="text-[12.5px] font-medium text-ink" style={{ animation: `aui220-in .3s ${EASE} both` }}>
            ! The card on file was declined, so nothing changed. Update the card in Billing and try again.
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {onCancel && (
            <button type="button" onClick={onCancel} className="h-10 rounded-lg px-4 text-[14px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
              Keep current plan
            </button>
          )}
          <button
            type="button"
            onClick={confirm}
            aria-busy={state === "busy" || undefined}
            className="relative h-10 rounded-lg bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[background-color,transform] duration-150 hover:bg-ink-2 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 active:scale-[0.98]"
          >
            <span className={cx("tabular-nums transition-opacity duration-150", state === "busy" && "opacity-0")}>Upgrade and pay {format(dueToday)}</span>
            {state === "busy" && (
              <span className="absolute inset-0 flex items-center justify-center gap-2">
                <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-paper/30 border-t-paper motion-reduce:animate-none" />
                Upgrading…
              </span>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

export default SeatUpgrade;
