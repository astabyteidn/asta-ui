"use client";

import { useState } from "react";
import { StatusDotBadge, type ServiceStatus } from "@/components/kit/variants/badge-aui-091";

const SERVICES: { name: string; region: string; status: ServiceStatus; detail: string }[] = [
  { name: "Dashboard", region: "Jakarta", status: "operational", detail: "99.99%" },
  { name: "Public API", region: "Jakarta", status: "operational", detail: "99.98%" },
  { name: "Webhooks", region: "Singapore", status: "degraded", detail: "slow" },
  { name: "File storage", region: "Singapore", status: "maintenance", detail: "until 02:00" },
  { name: "Email delivery", region: "Tokyo", status: "unknown", detail: "new" },
];

export default function Demo() {
  const [incident, setIncident] = useState(false);
  const rows = SERVICES.map((s) => (incident && s.name === "Public API" ? { ...s, status: "outage" as const, detail: "since 14:20" } : s));
  const worst = incident ? "outage" : "degraded";

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 sm:p-5">
          <div>
            <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Astabyte status</p>
            <p className="mt-0.5 text-[12.5px] text-mute">Updated every minute</p>
          </div>
          <StatusDotBadge status={worst} live={incident} label={incident ? "Partial outage" : "Minor issues"} />
        </div>
        <ul className="divide-y divide-line">
          {rows.map((s) => (
            <li key={s.name} className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium text-ink">{s.name}</p>
                <p className="text-[12px] text-mute">{s.region}</p>
              </div>
              <StatusDotBadge status={s.status} detail={s.detail} appearance="plain" live={s.status === "outage"} />
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between gap-3 border-t border-line p-4 sm:px-5">
          <span className="text-[12.5px] text-mute">Try a state change</span>
          <button
            type="button"
            onClick={() => setIncident((v) => !v)}
            className="h-8 rounded-[8px] bg-paper-2 px-3 text-[13px] font-medium text-ink outline-none transition-[background-color] hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            {incident ? "Resolve incident" : "Start an incident"}
          </button>
        </div>
      </div>
    </div>
  );
}
