"use client";

import { useEffect, useRef, useState } from "react";
import { PipelineProgress, type PipelineStep } from "@/components/kit/variants/progress-aui-106";

// Seconds each step takes in the fake run.
const PLAN = [
  { id: "install", label: "Install", secs: 3 },
  { id: "test", label: "Test", secs: 5 },
  { id: "build", label: "Build image", secs: 6 },
  { id: "push", label: "Push", secs: 3 },
  { id: "release", label: "Release", secs: 2 },
];

const fmt = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`);

interface Run {
  /** Seconds spent per step so far. */
  spent: number[];
  /** Index of the running step, or -1 when stopped. */
  at: number;
  failedAt: number;
  cancelled: boolean;
  /** Push fails on the first run so the retry path shows. */
  pushFails: boolean;
}

const fresh = (pushFails: boolean): Run => ({ spent: PLAN.map(() => 0), at: 0, failedAt: -1, cancelled: false, pushFails });

export default function Demo() {
  const [run, setRun] = useState<Run>(() => fresh(true));
  const root = useRef<HTMLDivElement>(null);
  const live = run.at >= 0;

  // One tick per second while a step runs, paused offscreen or in a hidden tab.
  useEffect(() => {
    const el = root.current;
    if (!el || !live) return;
    let id = 0;
    let visible = true;
    const tick = () =>
      setRun((r) => {
        if (r.at < 0) return r;
        const spent = r.spent.map((s, i) => (i === r.at ? s + 1 : s));
        if (r.pushFails && PLAN[r.at].id === "push" && spent[r.at] >= 2) return { ...r, spent, at: -1, failedAt: r.at };
        if (spent[r.at] < PLAN[r.at].secs) return { ...r, spent };
        return { ...r, spent, at: r.at + 1 < PLAN.length ? r.at + 1 : -1 };
      });
    const sync = () => {
      const on = visible && !document.hidden;
      if (on && !id) id = window.setInterval(tick, 1000);
      if (!on && id) {
        window.clearInterval(id);
        id = 0;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.clearInterval(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [live]);

  const steps: PipelineStep[] = PLAN.map((p, i) => {
    const status = i === run.failedAt ? "failed" : i === run.at ? "running" : run.spent[i] >= p.secs ? "done" : run.cancelled && run.spent[i] > 0 ? "skipped" : "waiting";
    return { id: p.id, label: p.label, status, duration: run.spent[i] ? fmt(run.spent[i]) : undefined };
  });
  const total = run.spent.reduce((a, b) => a + b, 0);
  const finished = !live && run.failedAt < 0;

  return (
    <div ref={root} className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[620px]">
        <PipelineProgress
          title="Deploy astabyte-web"
          meta={
            <>
              <span className="font-mono text-[12px] text-ink-2">a41c9e2</span> · Add yearly plans to pricing · Rani Putri
            </>
          }
          steps={steps}
          elapsed={fmt(total)}
          onCancel={() => setRun((r) => ({ ...r, at: -1, cancelled: true }))}
          onRetry={() => setRun((r) => ({ ...r, spent: r.spent.map((s, i) => (i === r.failedAt ? 0 : s)), at: r.failedAt, failedAt: -1, pushFails: false }))}
        />
        <div className="mt-3 flex min-h-8 items-center justify-between gap-3 px-1 text-[12.5px] text-mute">
          <p aria-live="polite">
            {run.failedAt >= 0
              ? "Push failed: the registry timed out. Retry picks up from that step."
              : run.cancelled
                ? "Run cancelled. Nothing was released."
                : finished
                  ? "Released to ui.astabyte.com."
                  : "Deploying from main."}
          </p>
          {finished && (
            <button
              type="button"
              onClick={() => setRun(fresh(false))}
              className="h-8 shrink-0 rounded-[7px] px-2.5 font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Run again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
