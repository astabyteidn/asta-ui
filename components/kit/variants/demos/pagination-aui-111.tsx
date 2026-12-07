"use client";

import { useEffect, useRef, useState } from "react";
import { LoadMorePager } from "@/components/kit/variants/pagination-aui-111";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const TOTAL = 26;
const STEP = 6;
const CLIENTS = ["Kopi Senja", "Rani Putri Studio", "Dimas Arya", "Toko Laras", "Bengkel Maju", "Nadia Wedding", "Warung Pak Budi", "Sinar Logistik"];

const invoice = (i: number) => ({
  no: `INV-${String(1042 - i).padStart(4, "0")}`,
  client: CLIENTS[i % CLIENTS.length],
  amount: ((((i * 37) % 19) + 3) * 150_000).toLocaleString("id-ID"),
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
      <div className={`w-full max-w-[520px] overflow-hidden ${CARD}`}>
        <div className="flex items-start justify-between gap-3 p-5 pb-3 sm:p-6 sm:pb-3">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Invoices</p>
            <p className="mt-0.5 text-[13px] text-mute">Astabyte Studio · newest first</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoaded(STEP);
              setError(null);
              failedOnce.current = false;
            }}
            className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Reset demo
          </button>
        </div>
        <div ref={list} className="max-h-[310px] overflow-y-auto overscroll-contain border-t border-line">
          <ul className="px-2 pt-2 sm:px-3">
            {Array.from({ length: loaded }, (_, i) => invoice(i)).map((inv) => (
              <li key={inv.no} className="flex min-h-[52px] items-center justify-between gap-3 rounded-[10px] px-3 py-2 transition-[background-color] duration-150 hover:bg-paper-2/70">
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                    {inv.client.split(" ").slice(0, 2).map((w) => w[0]).join("")}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{inv.client}</p>
                    <p className="font-mono text-[11.5px] text-mute">{inv.no}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="whitespace-nowrap text-[13.5px] font-medium tabular-nums text-ink">
                    <span className="mr-1 text-[11.5px] font-normal text-mute">Rp</span>
                    {inv.amount}
                  </p>
                  <p className={`mt-0.5 inline-flex items-center gap-1 text-[11.5px] ${inv.paid ? "text-mute" : "font-medium text-ink"}`}>
                    <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${inv.paid ? "bg-brand" : "bg-ink"}`} />
                    {inv.paid ? "Paid" : "Overdue"}
                  </p>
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
