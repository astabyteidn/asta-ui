"use client";

import { useEffect, useRef, useState } from "react";
import { SlowLoadSkeleton, type LoadStatus } from "@/components/kit/variants/skeleton-aui-102";

const FEED = [
  { who: "Rani Putri", what: "published the December pricing page", when: "2 min" },
  { who: "Dimas Arya", what: "merged “Faster checkout on mobile”", when: "18 min", file: "checkout-v3.fig · 4.2 MB" },
  { who: "Nadia Halim", what: "invited sekar@astabyte.com as Editor", when: "1 h" },
  { who: "Bayu Pratama", what: "rotated the production API key", when: "3 h" },
];

const RUNS = [
  { id: "fast", label: "Normal load", ms: 1200, fail: false },
  { id: "slow", label: "Slow load", ms: 6500, fail: false },
  { id: "fail", label: "Failed load", ms: 1500, fail: true },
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
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Simulate" className="flex flex-wrap justify-center gap-1 rounded-[9px] bg-paper-2 p-1">
        {RUNS.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={run.id === r.id}
            onClick={() => start(r)}
            className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink"
          >
            {r.label}
          </button>
        ))}
      </div>
      <section aria-labelledby="aui102-demo-t" className="w-full max-w-[480px] rounded-[14px] bg-paper px-4 pb-2 pt-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)] sm:px-5">
        <h3 id="aui102-demo-t" className="mb-2 text-[15px] font-medium tracking-[-0.01em] text-ink">
          Workspace activity
        </h3>
        <SlowLoadSkeleton status={status} slowAfter={2500} label="Activity" error="Activity didn't load." onRetry={() => start(RUNS[0])} className="min-h-[300px]">
          <ul>
            {FEED.map((f) => (
              <li key={f.what} className="flex gap-3 border-b border-line py-3.5 last:border-0">
                <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11.5px] font-medium text-ink-2">
                  {f.who.split(" ").map((w) => w[0]).join("")}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between gap-3 text-[13.5px] text-ink-2">
                    <span>
                      <span className="font-medium text-ink">{f.who}</span> {f.what}
                    </span>
                    <time className="shrink-0 text-[12px] text-mute">{f.when}</time>
                  </p>
                  {f.file && <p className="mt-2 inline-flex rounded-[8px] bg-paper-2 px-2.5 py-1.5 text-[12.5px] text-ink-2">{f.file}</p>}
                </div>
              </li>
            ))}
          </ul>
        </SlowLoadSkeleton>
      </section>
    </div>
  );
}
