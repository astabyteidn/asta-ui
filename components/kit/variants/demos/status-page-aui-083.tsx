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
      <div className="flex w-full max-w-[600px] flex-col overflow-visible rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Deployments</p>
            <p className="mt-0.5 text-[13px] text-mute">Astabyte Cloud · toko-naboe</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
            Production
          </span>
        </div>
        <ul className="px-2 sm:px-3">
          {[
            ["8c41e2a", "main", "Fix Rupiah rounding on invoices", "Ready", "2 min ago", "RP"],
            ["1f09bd3", "feat/invoices", "Add PDF export for orders", "Building", "just now", "DA"],
            ["77de0a1", "main", "Bump image cache to 1 hour", "Ready", "1 h ago", "NS"],
          ].map(([sha, branch, msg, state, when, who]) => (
            <li key={sha} className="flex min-h-[52px] items-center gap-3 rounded-[10px] px-3 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2/70">
              <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                {who}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{msg}</span>
                <span className="mt-0.5 block truncate font-mono text-[11.5px] text-mute">
                  {branch} · {sha}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <span className={state === "Ready" ? "text-[12px] text-ink-2" : "inline-flex items-center gap-1.5 text-[12px] font-medium text-brand"}>
                  {state !== "Ready" && <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand motion-reduce:animate-none" />}
                  {state}
                </span>
                <span className="text-[11.5px] tabular-nums text-mute">{when}</span>
              </span>
            </li>
          ))}
        </ul>
        {/* The app footer: the pill opens upward. */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-5">
          <StatusWidget services={DEGRADED} side="top" onRefresh={refresh} />
          <span className="text-[12px] text-mute">© 2026 Astabyte</span>
        </div>
      </div>
    </div>
  );
}
