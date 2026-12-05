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
        "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-20px_rgb(0_0_0/0.25)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
            {title}
          </h3>
          <p className="mt-1 flex items-baseline gap-1.5">
            <span className="text-[30px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">{used}</span>
            <span className="text-[14px] text-mute">of {seats} used</span>
          </p>
        </div>
        <span className={cx("rounded-[6px] px-2 py-1 text-[12px] font-medium", waiting > 0 || used > seats ? "bg-ink text-paper" : "bg-paper-2 text-ink-2")}>{status}</span>
      </div>

      {/* One bar for the whole plan. The tick marks where paid seats end. */}
      <div className="relative mt-4">
        <div
          role="img"
          aria-label={`${used} seats used, ${pending} invites pending, ${seats} seats on the plan.`}
          className="flex h-3.5 w-full gap-[2px] overflow-hidden rounded-[5px] bg-paper-2"
        >
          {groups.map((g, i) => (
            <span key={g.id} aria-hidden className="h-full first:rounded-l-[5px]" style={{ width: pct(g.used), background: SHADES[Math.min(i, SHADES.length - 1)] }} />
          ))}
          {pending > 0 && <span aria-hidden className="h-full" style={{ width: pct(pending), background: HATCH }} />}
        </div>
        <span aria-hidden className="absolute -bottom-1 -top-1 w-[2px] rounded-full bg-ink" style={{ left: `calc(${pct(seats)} - 1px)` }} />
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {groups.map((g, i) => (
          <li key={g.id} className="min-w-0">
            <span className="flex items-center gap-1.5 text-[12px] text-mute">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: SHADES[Math.min(i, SHADES.length - 1)] }} />
              <span className="truncate">{g.label}</span>
            </span>
            <span className="text-[14px] font-medium tabular-nums text-ink">{g.used}</span>
          </li>
        ))}
        <li className="min-w-0">
          <span className="flex items-center gap-1.5 text-[12px] text-mute">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: HATCH }} />
            Pending
          </span>
          <span className="text-[14px] font-medium tabular-nums text-ink">{pending}</span>
        </li>
      </ul>

      <p className="mt-4 rounded-[10px] bg-paper-2 px-3.5 py-2.5 text-[13px] text-ink-2">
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

      <div className="mt-5 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p id={`${uid}-s`} className="text-[13px] font-medium text-ink">
              Add seats
            </p>
            <p className="text-[12.5px] text-mute">{rp(seatPrice)} per seat a month</p>
          </div>
          <div role="group" aria-labelledby={`${uid}-s`} className="flex items-center rounded-[8px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]">
            <button
              type="button"
              aria-label="One seat fewer"
              disabled={add <= 1 || state === "busy"}
              onClick={() => setAdd((a) => a - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-l-[8px] text-ink outline-none transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <path d="M3.5 8h9" />
              </svg>
            </button>
            <output aria-live="polite" className="w-10 text-center text-[14px] font-medium tabular-nums text-ink">
              {add}
            </output>
            <button
              type="button"
              aria-label="One seat more"
              disabled={add >= maxAdd || state === "busy"}
              onClick={() => setAdd((a) => a + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-r-[8px] text-ink outline-none transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
            >
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <path d="M3.5 8h9M8 3.5v9" />
              </svg>
            </button>
          </div>
        </div>

        <dl className="mt-3 space-y-1 text-[13px]">
          <div className="flex justify-between gap-3">
            <dt className="text-ink-2">Due today, prorated</dt>
            <dd className="font-medium tabular-nums text-ink">{rp(add * seatPrice * monthLeft)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink-2">New monthly total</dt>
            <dd className="tabular-nums text-ink">{rp((seats + add) * seatPrice)}</dd>
          </div>
        </dl>

        <Button variant="solid" className="mt-3 w-full" loading={state === "busy"} onClick={buy}>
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
