"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { StatusDotBadge, type ServiceStatus } from "@/components/kit/variants/badge-aui-091";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const SERVICES: { name: string; region: string; status: ServiceStatus; detail: string; bars: number[] }[] = [
  { name: "Dashboard", region: "Jakarta · ap-southeast-3", status: "operational", detail: "99.99%", bars: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { name: "Public API", region: "Jakarta · ap-southeast-3", status: "operational", detail: "99.98%", bars: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0] },
  { name: "Webhooks", region: "Singapore · ap-southeast-1", status: "degraded", detail: "slow", bars: [0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1] },
  { name: "File storage", region: "Singapore · ap-southeast-1", status: "maintenance", detail: "until 02:00", bars: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2] },
  { name: "Email delivery", region: "Tokyo · ap-northeast-1", status: "unknown", detail: "new", bars: [3, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0] },
];

// 0 ok, 1 slow, 2 maintenance, 3 no data, 4 outage. Shade plus height, so it never relies on colour alone.
const BAR = ["h-4 bg-brand/80", "h-3 bg-[color-mix(in_srgb,var(--color-ink)_40%,transparent)]", "h-2.5 bg-[color-mix(in_srgb,var(--color-ink)_22%,transparent)]", "h-1.5 bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]", "h-4 bg-ink"];

export default function Demo() {
  const [incident, setIncident] = useState(false);
  const rows = SERVICES.map((s) =>
    incident && s.name === "Public API" ? { ...s, status: "outage" as const, detail: "since 14:20", bars: [...s.bars.slice(0, 11), 4] } : s,
  );

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[540px] ${CARD}`}>
        <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
          <div className="min-w-0">
            <p className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Astabyte status</p>
            <p className="mt-0.5 text-[13px] text-mute">Checked every 60 seconds · last 12 hours</p>
          </div>
          <StatusDotBadge status={incident ? "outage" : "degraded"} live={incident} label={incident ? "Partial outage" : "Minor issues"} />
        </div>

        <ul className="px-2 sm:px-3">
          {rows.map((s) => (
            <li key={s.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-[10px] px-3 py-3 transition-[background-color] duration-150 hover:bg-paper-2/70 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{s.name}</p>
                <p className="truncate text-[12px] text-mute">{s.region}</p>
              </div>
              <div aria-hidden className="order-3 col-span-2 flex h-4 items-end gap-[3px] sm:order-none sm:col-span-1">
                {s.bars.map((b, i) => (
                  <span key={i} className={`w-full min-w-[5px] rounded-full sm:w-[5px] ${BAR[b]}`} />
                ))}
              </div>
              <div className="flex justify-end">
                <StatusDotBadge status={s.status} detail={s.detail} appearance="plain" size="sm" live={s.status === "outage"} />
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-6">
          <p className="text-[12px] text-mute">Subscribe for incident emails in Settings</p>
          <Button size="sm" variant={incident ? "solid" : "outline"} onClick={() => setIncident((v) => !v)}>
            {incident ? "Resolve incident" : "Simulate an outage"}
          </Button>
        </div>
      </div>
    </div>
  );
}
