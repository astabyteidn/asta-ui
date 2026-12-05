"use client";

import { useEffect, useRef, useState } from "react";
import { LoadMorePager } from "@/components/kit/variants/pagination-aui-111";

const TOTAL = 26;
const STEP = 6;
const CLIENTS = ["Kopi Senja", "Rani Putri Studio", "Dimas Arya", "Toko Laras", "Bengkel Maju", "Nadia Wedding", "Warung Pak Budi", "Sinar Logistik"];

const invoice = (i: number) => ({
  no: `INV-${String(1042 - i).padStart(4, "0")}`,
  client: CLIENTS[i % CLIENTS.length],
  amount: `Rp ${(((i * 37) % 19) + 3) * 150}.000`,
  paid: i % 5 !== 2,
});

export default function Demo() {
  const [loaded, setLoaded] = useState(STEP);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const failedOnce = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const load = () => {
    setLoading(true);
    setError(null);
    timer.current = setTimeout(() => {
      setLoading(false);
      // The third load fails once, so the retry path is easy to see.
      if (loaded >= STEP * 2 && !failedOnce.current) {
        failedOnce.current = true;
        setError("Couldn't load more invoices. Check your connection and try again.");
        return;
      }
      setLoaded((n) => Math.min(TOTAL, n + STEP));
    }, 700);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between border-b border-line p-4 sm:px-5">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Invoices</p>
          <button
            type="button"
            onClick={() => {
              setLoaded(STEP);
              setError(null);
              failedOnce.current = false;
            }}
            className="h-7 rounded-[7px] px-2.5 text-[12.5px] text-mute outline-none hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Reset demo
          </button>
        </div>
        <div ref={list} className="max-h-[300px] overflow-y-auto overscroll-contain">
          <ul className="divide-y divide-line">
            {Array.from({ length: loaded }, (_, i) => invoice(i)).map((inv) => (
              <li key={inv.no} className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-ink">{inv.client}</p>
                  <p className="font-mono text-[11.5px] text-mute">{inv.no}</p>
                </div>
                <div className="text-right">
                  <p className="text-[13.5px] tabular-nums text-ink">{inv.amount}</p>
                  <p className={`text-[11.5px] ${inv.paid ? "text-mute" : "font-medium text-ink"}`}>{inv.paid ? "Paid" : "Overdue"}</p>
                </div>
              </li>
            ))}
          </ul>
          <LoadMorePager
            loaded={loaded}
            total={TOTAL}
            step={STEP}
            itemLabel="invoices"
            loading={loading}
            error={error}
            onLoadMore={load}
            onBackToTop={() => list.current?.scrollTo({ top: 0, behavior: "smooth" })}
          />
        </div>
      </div>
    </div>
  );
}
