"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const rp = (n: number) => `Rp ${new Intl.NumberFormat("id-ID").format(Math.round(n))}`;

export interface SeatGroup {
  id: string;
  label: string;
  /** Seats this team uses. */
  used: number;
}

export interface SeatUsageProps {
  /** Seats on the plan. */
  seats?: number;
  /** Teams that use seats. Shades step from ink to light grey in this order. */
  groups?: SeatGroup[];
  /** Invites sent but not accepted. They take a seat once accepted. */
  pending?: number;
  /** Rupiah per seat per month. */
  seatPrice?: number;
  /** Share of the month still left, 0–1, for the prorated charge. */
  monthLeft?: number;
  /** Add seats. Resolve when the plan is updated, throw to show an error. */
  onAddSeats?: (count: number) => Promise<void> | void;
  /** Most seats you can add in one go. */
  maxAdd?: number;
  title?: string;
  className?: string;
}

const GROUPS: SeatGroup[] = [
  { id: "eng", label: "Engineering", used: 14 },
  { id: "design", label: "Design", used: 6 },
  { id: "ops", label: "Operations", used: 4 },
];

// Ink at falling strengths, so teams stay apart without extra hues.
const SHADES = ["var(--color-ink)", "color-mix(in srgb,var(--color-ink) 62%,var(--color-paper))", "color-mix(in srgb,var(--color-ink) 36%,var(--color-paper))", "color-mix(in srgb,var(--color-ink) 22%,var(--color-paper))"];
const HATCH = "repeating-linear-gradient(135deg,var(--color-brand) 0 2px,transparent 2px 6px)";

/**
 * aui-070 · Seat-based usage: one stacked bar split by team, pending invites hatched on the end, a word
 * status when invites outrun free seats, and a stepper that prices extra seats before you buy them.
 */
export function SeatUsage({
  seats: start = 26,
  groups = GROUPS,
  pending = 3,
  seatPrice = 120000,
  monthLeft = 0.6,
  onAddSeats,
  maxAdd = 50,
  title = "Seats",
  className,
}: SeatUsageProps) {
  const uid = useId();
  const [seats, setSeats] = useState(start);
  const [add, setAdd] = useState(2);
  const [state, setState] = useState<"idle" | "busy" | "done" | "fail">("idle");

  const used = groups.reduce((a, g) => a + g.used, 0);
  const free = Math.max(0, seats - used);
  const waiting = Math.max(0, pending - free);
  const scale = Math.max(seats, used + pending);
  const pct = (n: number) => `${(n / scale) * 100}%`;
  const status = used > seats ? "Over plan" : waiting > 0 ? "Invites waiting" : free <= 2 ? "Nearly full" : "Room to grow";

  const buy = async () => {
    setState("busy");
    try {
      await onAddSeats?.(add);
      setSeats((s) => s + add);
      setState("done");
    } catch {
      setState("fail");
    }
  };

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "w-full max-w-[480px] rounded-[14px] bg-paper p-5 sm:p-6",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-seat-usage" precedence="asta">{`@keyframes asta-su-grow{from{opacity:0;transform:scaleX(.92)}to{opacity:1;transform:none}}.asta-su-grow{transform-origin:left;animation:asta-su-grow .4s cubic-bezier(.16,1,.3,1) both}@media (prefers-reduced-motion:reduce){.asta-su-grow{animation:none}}`}</style>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-[13px] text-mute">Billed monthly per seat</p>
        </div>
        <span
          className={cx(
            "inline-flex shrink-0 items-center gap-1.5 rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium",
            waiting > 0 || used > seats ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
          )}
        >
          <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", waiting > 0 || used > seats ? "bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" : "bg-[color-mix(in_srgb,var(--color-ink)_40%,transparent)]")} />
          {status}
        </span>
      </div>
      <p className="mt-5 flex items-baseline gap-2">
        <span className="text-[36px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{used}</span>
        <span className="text-[13px] tabular-nums text-mute">of {seats} seats used</span>
      </p>

      {/* One bar for the whole plan. The tick marks where paid seats end. */}
      <div className="relative mt-4">
        <div
          role="img"
          aria-label={`${used} seats used, ${pending} invites pending, ${seats} seats on the plan.`}
          className="asta-su-grow flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
        >
          {groups.map((g, i) => (
            <span key={g.id} aria-hidden className="h-full first:rounded-l-full" style={{ width: pct(g.used), background: SHADES[Math.min(i, SHADES.length - 1)] }} />
          ))}
          {pending > 0 && <span aria-hidden className="h-full rounded-r-full opacity-70" style={{ width: pct(pending), background: HATCH }} />}
        </div>
        <span aria-hidden className="absolute -bottom-1.5 -top-1.5 w-[2px] rounded-full bg-ink shadow-[0_0_0_2px_var(--color-paper)]" style={{ left: `calc(${pct(seats)} - 1px)` }} />
      </div>

      <ul className="mt-5 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-x-4 gap-y-3 sm:grid-cols-[repeat(4,minmax(0,1fr))]">
        {groups.map((g, i) => (
          <li key={g.id} className="min-w-0">
            <span className="flex items-center gap-1.5 text-[12px] text-mute">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: SHADES[Math.min(i, SHADES.length - 1)] }} />
              <span className="truncate">{g.label}</span>
            </span>
            <span className="mt-0.5 block text-[15px] font-medium tracking-[-0.01em] tabular-nums text-ink">{g.used}</span>
          </li>
        ))}
        <li className="min-w-0">
          <span className="flex items-center gap-1.5 text-[12px] text-mute">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: HATCH }} />
            Pending
          </span>
          <span className="mt-0.5 block text-[15px] font-medium tracking-[-0.01em] tabular-nums text-ink">{pending}</span>
        </li>
      </ul>

      <p className="mt-5 text-pretty rounded-[10px] bg-paper-2 px-3.5 py-3 text-[13px] leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {used > seats ? (
          <>
            <span className="font-medium text-ink">{used - seats} over the plan.</span> Add seats before the next invoice.
          </>
        ) : waiting > 0 ? (
          <>
            <span className="font-medium text-ink">{waiting} {waiting === 1 ? "invite waits" : "invites wait"} for a seat.</span> Add seats so they can join.
          </>
        ) : (
          <>
            <span className="font-medium text-ink">{free - pending} {free - pending === 1 ? "seat" : "seats"} free</span> after pending invites.
          </>
        )}
      </p>

      <div className="mt-6 border-t border-line pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p id={`${uid}-s`} className="text-[13.5px] font-medium tracking-[-0.01em] text-ink">
              Add seats
            </p>
            <p className="mt-0.5 whitespace-nowrap text-[12px] tabular-nums text-mute">{rp(seatPrice)} per seat a month</p>
          </div>
          <div role="group" aria-labelledby={`${uid}-s`} className="flex items-center gap-0.5 rounded-[10px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <button
              type="button"
              aria-label="One seat fewer"
              disabled={add <= 1 || state === "busy"}
              onClick={() => setAdd((a) => a - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] text-ink outline-none transition-[transform,opacity] duration-150 active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M4 12h16" />
              </svg>
            </button>
            <output aria-live="polite" className="w-10 text-center text-[15px] font-medium tabular-nums text-ink">
              {add}
            </output>
            <button
              type="button"
              aria-label="One seat more"
              disabled={add >= maxAdd || state === "busy"}
              onClick={() => setAdd((a) => a + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] text-ink outline-none transition-[transform,opacity] duration-150 active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M12 4v16" />
                <path d="M4 12h16" />
              </svg>
            </button>
          </div>
        </div>

        <dl className="mt-4 space-y-2 rounded-[10px] bg-paper-2 px-3.5 py-3 text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <div className="flex justify-between gap-3">
            <dt className="text-ink-2">Due today, prorated</dt>
            <dd className="whitespace-nowrap font-medium tabular-nums text-ink">{rp(add * seatPrice * monthLeft)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink-2">New monthly total</dt>
            <dd className="whitespace-nowrap tabular-nums text-ink">{rp((seats + add) * seatPrice)}</dd>
          </div>
        </dl>

        <Button variant="solid" className="mt-4 w-full" loading={state === "busy"} onClick={buy}>
          Add {add} {add === 1 ? "seat" : "seats"}
        </Button>
        <p aria-live="polite" className="mt-2 min-h-[18px] text-[12.5px] text-mute">
          {state === "done" && `Done. Your plan now has ${seats} seats.`}
          {state === "fail" && <span className="text-ink">Couldn&apos;t update the plan. Check your card in Billing, then try again.</span>}
        </p>
      </div>
    </section>
  );
}

export default SeatUsage;
