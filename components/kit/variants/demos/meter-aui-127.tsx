"use client";

import { useEffect, useRef, useState } from "react";
import { SeatBlockMeter } from "@/components/kit/variants/meter-aui-127";

const PEOPLE = ["Nadia Rahma", "Dimas Arya", "Rani Putri", "Bayu Saputra", "Sari Wulandari", "Fajar Nugroho", "Intan Lestari"].map((name) => ({ name }));

const BTN =
  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium outline-none transition-[background-color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-45";

export default function Demo() {
  const [total, setTotal] = useState(10);
  const [pending, setPending] = useState(1);
  const [loading, setLoading] = useState(true);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    t.current = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(t.current);
  }, []);

  const free = total - PEOPLE.length - pending;

  return (
    <div className="flex min-h-[440px] w-full items-center justify-center p-4 sm:p-8">
      <div className="flex w-full max-w-[500px] flex-col gap-5 rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <SeatBlockMeter
          label="Team seats"
          total={total}
          holders={PEOPLE}
          pending={pending}
          loading={loading}
          action={
            <div className="flex items-center gap-1">
              <button type="button" aria-label="Remove a seat" disabled={loading || free <= 0} onClick={() => setTotal((n) => n - 1)} className={`${BTN} w-8 justify-center px-0 text-ink-2 hover:bg-paper-2 hover:text-ink`}>
                −
              </button>
              <button type="button" disabled={loading || total >= 20} onClick={() => setTotal((n) => n + 1)} className={`${BTN} bg-paper-2 text-ink hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))]`}>
                Add seat
              </button>
            </div>
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          <div>
            <p className="text-[13px] text-ink-2">Rp 85.000 per seat each month</p>
            <p className="mt-0.5 text-[12.5px] tabular-nums text-mute">Next bill Rp {(total * 85000).toLocaleString("id-ID")}</p>
          </div>
          <div className="flex gap-1.5">
            <button type="button" disabled={loading || pending === 0} onClick={() => setPending((p) => p - 1)} className={`${BTN} text-ink-2 hover:bg-paper-2 hover:text-ink`}>
              Revoke invite
            </button>
            <button type="button" disabled={loading || free <= 0} onClick={() => setPending((p) => p + 1)} className={`${BTN} bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`}>
              Invite person
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
