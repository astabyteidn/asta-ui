"use client";

import { useRef, useState } from "react";
import { IntegrationSyncList, type SyncApp } from "@/components/kit/variants/integrations-aui-081";

// Invented apps with neutral names. Never real brands.
const APPS: SyncApp[] = [
  { id: "gridbook", name: "Gridbook", mark: "G", shape: "square", target: "Orders → Finance workbook", state: "synced", lastSync: "4 min ago", records: 1284 },
  { id: "tablewell", name: "Tablewell", mark: "T", shape: "circle", filled: true, target: "All tables → warehouse", state: "synced", lastSync: "12 min ago", records: 48210 },
  { id: "ledgerly", name: "Ledgerly", mark: "L", shape: "circle", target: "Invoices → ledger", state: "error", lastSync: "2 h ago", error: "The access token expired. Reconnect to keep syncing." },
  { id: "metricbay", name: "Metricbay", mark: "Mb", shape: "hex", target: "Product events → funnels", state: "paused", lastSync: "Yesterday" },
];

const VIEWS = ["Apps", "Loading", "Empty"] as const;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Apps");
  // Tablewell fails its first manual sync, so the error row is easy to see.
  const tries = useRef(0);

  async function sync(id: string) {
    await wait(1300);
    if (id === "tablewell" && tries.current++ === 0) throw new Error("The warehouse refused the connection. Check its IP allowlist.");
    return Math.round(60 + Math.random() * 900);
  }

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <div role="group" aria-label="Preview state" className="flex gap-0.5 rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
          >
            {v}
          </button>
        ))}
      </div>
      <IntegrationSyncList
        key={view}
        className="max-w-[600px]"
        apps={view === "Empty" ? [] : APPS}
        loading={view === "Loading"}
        onSync={sync}
        onReconnect={() => wait(800)}
      />
    </div>
  );
}
