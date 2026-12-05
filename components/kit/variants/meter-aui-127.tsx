"use client";

import type { ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui127-pop { from { opacity: 0; transform: scale(.9) } }
@keyframes aui127-fade { from { opacity: 0; transform: translateY(2px) } }
@media (prefers-reduced-motion: reduce) { .aui127, .aui127 * { animation: none !important; transition: none !important } }`;

export interface SeatHolder {
  /** Full name. Its initials go in the block and the name in the tooltip. */
  name: string;
}

export interface SeatBlockMeterProps {
  label?: string;
  /** Seats on the plan. One block each. */
  total: number;
  /** People who hold a seat, in order. Their count is the used number. */
  holders?: SeatHolder[];
  /** Invites sent but not accepted. They hold a seat too, shown hatched. */
  pending?: number;
  /** Something on the right of the title, e.g. an "Add seats" button. */
  action?: ReactNode;
  /** Note shown when no seat is free. */
  fullNote?: ReactNode;
  /** Blocks per row. Default 10. */
  columns?: number;
  /** Placeholder blocks in the final layout. */
  loading?: boolean;
  className?: string;
}

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

/**
 * Seats as a row of blocks you can count: a filled block per person, a hatched one per open invite and an
 * outline per free seat. The legend spells out each number, so the state never relies on shade alone.
 */
export function SeatBlockMeter({ label = "Seats", total, holders = [], pending = 0, action, fullNote = "Every seat is taken. Add seats to invite more people.", columns = 10, loading, className }: SeatBlockMeterProps) {
  const used = Math.min(total, holders.length);
  const waiting = Math.max(0, Math.min(total - used, pending));
  const free = Math.max(0, total - used - waiting);
  const full = free === 0 && !loading;

  return (
    <div className={cx("aui127 flex w-full flex-col gap-4", className)}>
      <style href="asta-aui127" precedence="asta">{KEYFRAMES}</style>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">{label}</p>
          <p className="mt-0.5 text-[13px] tabular-nums text-mute" aria-live="polite">
            {loading ? (
              <span className="inline-block h-3 w-28 rounded-[4px] bg-paper-2 align-middle shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" />
            ) : (
              <>
                <span className="font-medium text-ink">{used + waiting}</span> of {total} taken · {free} free
              </>
            )}
          </p>
        </div>
        {action}
      </div>

      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={used + waiting}
        aria-valuetext={`${used} in use, ${waiting} invited, ${free} free of ${total}`}
        aria-busy={loading || undefined}
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }, (_, i) => {
          const holder = i < used ? holders[i] : undefined;
          const invited = !holder && i < used + waiting;
          const title = loading ? undefined : holder ? holder.name : invited ? "Invite pending" : "Free seat";
          return (
            <span
              key={holder ? `h-${holder.name}` : invited ? `p-${i}` : `f-${i}`}
              title={title}
              aria-hidden
              className={cx(
                "relative grid aspect-square place-items-center overflow-hidden rounded-[7px] text-[10.5px] font-medium tracking-[-0.01em] transition-[opacity,transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]",
                loading
                  ? "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
                  : holder
                    ? "animate-[aui127-pop_.4s_cubic-bezier(.16,1,.3,1)_both] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.12),transparent)] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.2),0_1px_2px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]"
                    : invited
                      ? "animate-[aui127-pop_.4s_cubic-bezier(.16,1,.3,1)_both] text-ink-2 shadow-[inset_0_0_0_1.5px_var(--color-ink)] [background:repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-ink)_14%,transparent)_0_2px,transparent_2px_6px)]"
                      : "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent)]",
              )}
              style={loading ? undefined : { animationDelay: `${Math.min(i, 20) * 18}ms` }}
            >
              {holder && <span className="max-[380px]:hidden">{initials(holder.name)}</span>}
            </span>
          );
        })}
      </div>

      <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[12px]">
        <li className="flex items-center gap-1.5 text-ink-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] bg-ink" />
          In use <span className="tabular-nums text-mute">{used}</span>
        </li>
        <li className="flex items-center gap-1.5 text-ink-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] shadow-[inset_0_0_0_1.5px_var(--color-ink)] [background:repeating-linear-gradient(135deg,color-mix(in_srgb,var(--color-ink)_20%,transparent)_0_1.5px,transparent_1.5px_4px)]" />
          Invited <span className="tabular-nums text-mute">{waiting}</span>
        </li>
        <li className="flex items-center gap-1.5 text-ink-2">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[3px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]" />
          Free <span className="tabular-nums text-mute">{free}</span>
        </li>
      </ul>

      {full && (
        <p className="flex animate-[aui127-fade_.4s_cubic-bezier(.16,1,.3,1)_both] items-start gap-2 rounded-[10px] bg-paper-2 px-3 py-2.5 text-pretty text-[12.5px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0Z" />
            <path d="M12 9.5v4M12 17h.01" />
          </svg>
          {fullNote}
        </p>
      )}
    </div>
  );
}

export default SeatBlockMeter;
