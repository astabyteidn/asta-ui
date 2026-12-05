"use client";

import { useEffect, useRef, useState } from "react";
import { LoadingOverlay } from "@/components/kit/variants/spinner-aui-098";

type Row = { plan: string; seats: number; mrr: number; change: number };

const DATA: Record<string, Row[]> = {
  "30d": [
    { plan: "Starter", seats: 412, mrr: 18_540_000, change: 4.2 },
    { plan: "Growth", seats: 1_208, mrr: 96_640_000, change: 7.9 },
    { plan: "Scale", seats: 386, mrr: 61_760_000, change: -1.4 },
  ],
  "90d": [
    { plan: "Starter", seats: 398, mrr: 17_910_000, change: 2.1 },
    { plan: "Growth", seats: 1_102, mrr: 88_160_000, change: 12.6 },
    { plan: "Scale", seats: 391, mrr: 62_560_000, change: 3.3 },
  ],
};

const idr = (n: number) => `Rp ${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;

export default function Demo() {
  const [range, setRange] = useState<"30d" | "90d">("30d");
  const [rows, setRows] = useState(DATA["30d"]);
  const [loading, setLoading] = useState(false);
  const [slowNet, setSlowNet] = useState(false);
  const [note, setNote] = useState("Updated at 09:30");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const load = (r: "30d" | "90d") => {
    setRange(r);
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => {
        setRows(DATA[r]);
        setLoading(false);
        setNote(`Updated just now · last ${r === "30d" ? "30" : "90"} days`);
      },
      slowNet ? 6500 : 1400,
    );
  };

  const cancel = () => {
    clearTimeout(timer.current);
    setLoading(false);
    setNote("Refresh cancelled. Showing the previous numbers.");
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div>
            <p className="text-[14.5px] font-medium tracking-[-0.01em] text-ink">Revenue by plan</p>
            <p className="text-[12px] text-mute" aria-live="polite">
              {note}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <div role="group" aria-label="Range" className="flex gap-0.5 rounded-[8px] bg-paper-2 p-0.5">
              {(["30d", "90d"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={range === r}
                  onClick={() => load(r)}
                  className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink"
                >
                  {r}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => load(range)}
              disabled={loading}
              className="h-8 rounded-[7px] bg-ink px-3 text-[12.5px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 active:scale-[0.97] disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
            >
              Refresh
            </button>
          </div>
        </div>
        <LoadingOverlay loading={loading} label="Refreshing revenue" onCancel={cancel} className="rounded-b-[14px]">
          <table className="w-full text-left text-[13.5px]">
            <thead>
              <tr className="text-[12px] text-mute">
                <th className="px-5 py-2.5 font-normal">Plan</th>
                <th className="px-3 py-2.5 text-right font-normal">Seats</th>
                <th className="px-3 py-2.5 text-right font-normal">MRR</th>
                <th className="px-5 py-2.5 text-right font-normal">Change</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.plan} className="border-t border-line">
                  <td className="px-5 py-3 font-medium text-ink">{r.plan}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-2">{r.seats.toLocaleString("id-ID")}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-ink-2">{idr(r.mrr)}</td>
                  <td className={`px-5 py-3 text-right tabular-nums ${r.change >= 0 ? "text-brand" : "text-ink-2"}`}>
                    {r.change >= 0 ? "▲ +" : "▼ −"}
                    {Math.abs(r.change)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </LoadingOverlay>
        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-2.5">
          <span className="text-[12px] text-mute">Simulate a slow network to see the long-wait note.</span>
          <button
            type="button"
            aria-pressed={slowNet}
            onClick={() => setSlowNet((s) => !s)}
            className="h-7 shrink-0 rounded-[6px] px-2.5 text-[12px] font-medium text-ink-2 outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper-2 aria-pressed:text-ink"
          >
            Slow network {slowNet ? "on" : "off"}
          </button>
        </div>
      </div>
    </div>
  );
}
