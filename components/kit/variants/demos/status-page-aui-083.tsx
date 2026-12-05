"use client";

import { useRef } from "react";
import { StatusWidget, type WidgetService } from "@/components/kit/variants/status-page-aui-083";

const DEGRADED: WidgetService[] = [
  { name: "Dashboard", status: "operational" },
  { name: "REST API", status: "operational" },
  { name: "Builds", status: "degraded", note: "Queues run about 4 min slow in Jakarta." },
  { name: "Webhooks", status: "operational" },
  { name: "Email delivery", status: "operational" },
];
const RECOVERED: WidgetService[] = DEGRADED.map((s) => ({ name: s.name, status: "operational" }));

export default function Demo() {
  const calls = useRef(0);
  // First refresh fails, the next one comes back with builds recovered, then it flips back.
  const refresh = () =>
    new Promise<WidgetService[]>((resolve, reject) => {
      const n = calls.current++;
      setTimeout(() => (n === 0 ? reject(new Error("offline")) : resolve(n % 2 ? RECOVERED : DEGRADED)), 900);
    });

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[620px] flex-col overflow-visible rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="text-[12.5px] text-mute">Astabyte Cloud</p>
            <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Deployments</p>
          </div>
          <span className="rounded-[7px] bg-paper-2 px-2.5 py-1 text-[12px] text-ink-2">Production</span>
        </div>
        <ul className="divide-y divide-line px-5">
          {[
            ["main · 8c41e2a", "Ready", "2 min ago"],
            ["feat/invoices · 1f09bd3", "Building", "just now"],
            ["main · 77de0a1", "Ready", "1 h ago"],
          ].map(([ref, state, when]) => (
            <li key={ref} className="flex items-center justify-between gap-3 py-3 text-[13.5px]">
              <span className="truncate font-mono text-[12.5px] text-ink">{ref}</span>
              <span className="flex shrink-0 items-center gap-3">
                <span className={state === "Ready" ? "text-ink-2" : "font-medium text-ink"}>{state}</span>
                <span className="w-[72px] text-right text-[12.5px] text-mute">{when}</span>
              </span>
            </li>
          ))}
        </ul>
        {/* The app footer: the pill opens upward. */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <StatusWidget services={DEGRADED} side="top" onRefresh={refresh} />
          <span className="text-[12px] text-mute">© 2026 Astabyte</span>
        </div>
      </div>
    </div>
  );
}
