"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { SeatBlockMeter } from "@/components/kit/variants/meter-aui-127";

const PEOPLE = ["Nadia Rahma", "Dimas Arya", "Rani Putri", "Bayu Saputra", "Sari Wulandari", "Fajar Nugroho", "Intan Lestari"].map((name) => ({ name }));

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
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[500px] flex-col gap-6 rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <SeatBlockMeter
          label="Team seats"
          total={total}
          holders={PEOPLE}
          pending={pending}
          loading={loading}
          action={
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" iconOnly aria-label="Remove a seat" disabled={loading || free <= 0} onClick={() => setTotal((n) => n - 1)}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                  <path d="M3.5 8h9" />
                </svg>
              </Button>
              <Button variant="outline" size="sm" disabled={loading || total >= 20} onClick={() => setTotal((n) => n + 1)}>
                Add seat
              </Button>
            </div>
          }
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <div>
            <p className="text-[12px] text-mute">Next bill · Rp 85.000 per seat</p>
            <p className="mt-1 whitespace-nowrap text-[20px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">
              <span className="mr-1 text-[0.6em] text-mute">Rp</span>
              {(total * 85000).toLocaleString("id-ID")}
            </p>
          </div>
          <div className="flex gap-1.5">
            <Button variant="ghost" size="sm" disabled={loading || pending === 0} onClick={() => setPending((p) => p - 1)}>
              Revoke invite
            </Button>
            <Button size="sm" disabled={loading || free <= 0} onClick={() => setPending((p) => p + 1)}>
              Invite person
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
