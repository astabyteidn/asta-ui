"use client";

import { useEffect, useRef, useState } from "react";
import { SlowLoadSkeleton, type LoadStatus } from "@/components/kit/variants/skeleton-aui-102";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const SEG =
  "h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

const FEED = [
  { who: "Rani Putri", what: "published the December pricing page", when: "2 min", tone: "bg-ink text-paper" },
  { who: "Dimas Arya", what: "merged “Faster checkout on mobile”", when: "18 min", file: { name: "checkout-v3.fig", size: "4,2 MB" }, tone: "bg-brand text-on-brand" },
  { who: "Nadia Halim", what: "invited sekar@astabyte.com as Editor", when: "1 h", tone: "bg-paper-2 text-ink-2" },
  { who: "Bayu Pratama", what: "rotated the production API key", when: "3 h", tone: "bg-paper-2 text-ink-2" },
];

const RUNS = [
  { id: "fast", label: "Normal", ms: 1200, fail: false },
  { id: "slow", label: "Slow", ms: 6500, fail: false },
  { id: "fail", label: "Failed", ms: 1500, fail: true },
] as const;

export default function Demo() {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [run, setRun] = useState<(typeof RUNS)[number]>(RUNS[0]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const start = (r: (typeof RUNS)[number]) => {
    setRun(r);
    setStatus("loading");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(r.fail ? "error" : "ready"), r.ms);
  };
  useEffect(() => {
    timer.current = setTimeout(() => setStatus("ready"), 1200);
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <section aria-labelledby="aui102-demo-t" className={`w-full max-w-[480px] ${CARD}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-2 sm:p-6 sm:pb-2">
          <div>
            <h3 id="aui102-demo-t" className="text-[15px] font-medium tracking-[-0.015em] text-ink">
              Workspace activity
            </h3>
            <p className="mt-0.5 text-[13px] text-mute">Astabyte Studio · today</p>
          </div>
          <div role="group" aria-label="Simulate a load" className="flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {RUNS.map((r) => (
              <button key={r.id} type="button" aria-pressed={run.id === r.id} onClick={() => start(r)} className={SEG}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <div className="px-5 pb-3 sm:px-6">
          <SlowLoadSkeleton status={status} slowAfter={2500} label="Activity" error="Activity didn't load." onRetry={() => start(RUNS[0])} className="min-h-[300px]">
            <ul>
              {FEED.map((f) => (
                <li key={f.what} className="flex gap-3 border-b border-line py-3.5 last:border-0">
                  <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-medium ${f.tone}`}>
                    {f.who.split(" ").map((w) => w[0]).join("")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-baseline justify-between gap-3 text-[13.5px] leading-snug text-ink-2">
                      <span className="text-pretty">
                        <span className="font-medium text-ink">{f.who}</span> {f.what}
                      </span>
                      <time className="shrink-0 text-[12px] tabular-nums text-mute">{f.when}</time>
                    </p>
                    {f.file && (
                      <p className="mt-2.5 flex max-w-[260px] items-center gap-2.5 rounded-[10px] bg-paper-2 p-2 pr-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                        <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 1.5h5L12.5 5v9.5H4zM9 1.5V5h3.5" />
                          </svg>
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[12.5px] font-medium text-ink">{f.file.name}</span>
                          <span className="block text-[11.5px] tabular-nums text-mute">{f.file.size}</span>
                        </span>
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </SlowLoadSkeleton>
        </div>
      </section>
    </div>
  );
}
