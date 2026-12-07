"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { LoadingOverlay } from "@/components/kit/variants/spinner-aui-098";

type Row = { plan: string; seats: number; mrr: number; change: number };

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const SEG =
  "h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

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

const jt = (n: number) => (n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 });

export default function Demo() {
  const [range, setRange] = useState<"30d" | "90d">("30d");
  const [rows, setRows] = useState(DATA["30d"]);
  const [loading, setLoading] = useState(false);
  const [slowNet, setSlowNet] = useState(false);
  const [note, setNote] = useState("Updated today at 09:30");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const total = rows.reduce((a, r) => a + r.mrr, 0);
  const max = Math.max(...rows.map((r) => r.mrr));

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
    setNote("Refresh cancelled · showing the previous numbers");
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[540px] ${CARD}`}>
        <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
          <div className="min-w-0">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Revenue by plan</p>
            <p className="mt-0.5 text-[13px] text-mute" aria-live="polite">
              {note}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div role="group" aria-label="Range" className="flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              {(["30d", "90d"] as const).map((r) => (
                <button key={r} type="button" aria-pressed={range === r} onClick={() => load(r)} className={SEG}>
                  {r === "30d" ? "30 days" : "90 days"}
                </button>
              ))}
            </div>
            <Button size="sm" variant="outline" onClick={() => load(range)} disabled={loading} aria-label="Refresh revenue" iconOnly>
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M13 8a5 5 0 1 1-1.5-3.6M13 2.5v2.5h-2.5" />
              </svg>
            </Button>
          </div>
        </div>

        <LoadingOverlay loading={loading} label="Refreshing revenue" onCancel={cancel} className="mx-5 mb-5 rounded-[10px] sm:mx-6 sm:mb-6">
          <div className="rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <p className="text-[12px] text-mute">Monthly recurring revenue</p>
            <p className="mt-1.5 whitespace-nowrap text-[30px] font-medium leading-none tracking-[-0.035em] text-ink tabular-nums">
              <span className="mr-1 text-[0.55em] font-normal tracking-normal text-mute">Rp</span>
              {jt(total)}
              <span className="ml-1 text-[0.55em] font-normal tracking-normal text-mute">jt</span>
            </p>
            <ul className="mt-4 grid gap-3">
              {rows.map((r) => (
                <li key={r.plan} className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="text-[13px] font-medium text-ink">{r.plan}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                    <span
                      className={`block h-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none ${r.plan === "Growth" ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_22%,transparent)]"}`}
                      style={{ transform: `scaleX(${r.mrr / max})` }}
                    />
                  </span>
                  <span className="flex items-center gap-2 whitespace-nowrap text-[12.5px] tabular-nums">
                    <span className="text-ink-2">Rp {jt(r.mrr)} jt</span>
                    <span className={`w-[52px] text-right ${r.change >= 0 ? "text-brand" : "text-mute"}`}>
                      {r.change >= 0 ? "↑ +" : "↓ −"}
                      {Math.abs(r.change)}%
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </LoadingOverlay>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5 sm:px-6">
          <span className="text-[12px] text-mute">Slow network shows the long-wait note.</span>
          <button type="button" aria-pressed={slowNet} onClick={() => setSlowNet((s) => !s)} className={`shrink-0 bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] ${SEG}`}>
            Slow network {slowNet ? "on" : "off"}
          </button>
        </div>
      </div>
    </div>
  );
}
