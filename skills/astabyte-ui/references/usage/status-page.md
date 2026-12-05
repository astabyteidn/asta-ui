# Status page (`status-page`)

Install: `pnpm dlx asta-ui@latest add status-page`. Import from `@/components/astabyte/status-page`. Page: https://ui.astabyte.com/status-page

## API

```tsx
export type ComponentStatus = "operational" | "degraded" | "outage" | "maintenance";

export type DayStatus = ComponentStatus | "none";

export interface StatusDay {
  date: Date;
  status: DayStatus;
  /** Uptime that day, 0–100. Left out, it follows the status. */
  uptime?: number;
  /** Title of the incident that day, shown in the tooltip. */
  incident?: string;
}

export interface StatusComponent {
  id: string;
  name: string;
  description?: string;
  status: ComponentStatus;
  /** Oldest first. Up to the longest range, one entry per day. */
  days: StatusDay[];
}

export type IncidentStage = "investigating" | "identified" | "monitoring" | "resolved";

export interface IncidentUpdate {
  stage: IncidentStage;
  at: Date;
  message: string;
}

export interface StatusIncident {
  id: string;
  title: string;
  impact: Exclude<ComponentStatus, "operational">;
  /** Names of the affected components. */
  components?: string[];
  /** Newest first. */
  updates: IncidentUpdate[];
}

export interface StatusPageProps {
  components?: StatusComponent[];
  activeIncidents?: StatusIncident[];
  pastIncidents?: StatusIncident[];
  /** Narrow screens always show 30 days. */
  ranges?: number[];
  defaultRange?: number;
  /** Subscribe the address on your server. Reject to show an error. */
  onSubscribe?: (email: string) => Promise<void> | void;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** Shown instead of the status, with retry when `onRetry` is set. */
  error?: string | null;
  onRetry?: () => void;
  updatedAt?: Date | null;
  /** UTC by default, so server and browser agree. */
  timeZone?: string;
  title?: string;
  description?: ReactNode;
  className?: string;
}

export function StatusPage({
  components = [],
  activeIncidents = [],
  pastIncidents = [],
  ranges = [30, 60, 90],
  defaultRange,
  onSubscribe,
  loading,
  error,
  onRetry,
  updatedAt,
  timeZone = "UTC",
  title = "Astabyte status",
  description = "Live status of the Astabyte API, dashboard and edge network.",
  className,
}: StatusPageProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { StatusPage, type StatusComponent, type StatusDay, type StatusIncident } from "@/components/astabyte/status-page";

const DAY = 86_400_000;
const MIN = 60_000;
// Midnight UTC today, so the server and the browser draw the same days.
const today = Math.floor(Date.now() / DAY) * DAY;
const at = (daysAgo: number, h = 0, m = 0) => new Date(today - daysAgo * DAY + h * 3_600_000 + m * MIN);

type Mark = [daysAgo: number, status: StatusDay["status"], uptime: number, incident: string];

function days(marks: Mark[], since = 90): StatusDay[] {
  return Array.from({ length: 90 }, (_, i) => {
    const ago = 89 - i;
    const hit = marks.find((m) => m[0] === ago);
    if (ago >= since) return { date: at(ago), status: "none" };
    return hit ? { date: at(ago), status: hit[1], uptime: hit[2], incident: hit[3] } : { date: at(ago), status: "operational", uptime: 100 };
  });
}

const COMPONENTS: StatusComponent[] = [
  { id: "api", name: "API", description: "REST and GraphQL endpoints", status: "degraded", days: days([[0, "degraded", 99.41, "Elevated latency on the API in eu-west"], [3, "degraded", 99.86, "Slow responses from /v2/search"], [41, "outage", 98.2, "API returned 503 for 26 minutes"], [66, "degraded", 99.7, "Rate limiter rejected valid requests"]]) },
  { id: "dash", name: "Dashboard", status: "operational", days: days([[41, "degraded", 99.6, "Dashboard couldn't load projects"], [12, "maintenance", 100, "Database upgrade"]]) },
  { id: "hooks", name: "Webhooks", description: "Event delivery to your endpoints", status: "operational", days: days([[3, "degraded", 99.12, "Webhook delivery delayed up to 9 minutes"], [27, "degraded", 99.8, "Retries queued twice for some events"]]) },
  { id: "builds", name: "Builds", status: "operational", days: days([[18, "outage", 97.9, "Builds stuck in the queue"], [19, "degraded", 99.5, "Slow cache restores on builds"]], 74) },
  { id: "edge", name: "Edge network", description: "CDN and TLS in 38 regions", status: "operational", days: days([[55, "degraded", 99.94, "Packet loss in the Singapore region"]]) },
];

const ACTIVE: StatusIncident[] = [
  {
    id: "i1",
    title: "Elevated latency on the API in eu-west",
    impact: "degraded",
    components: ["API"],
    updates: [
      { stage: "monitoring", at: at(0, 10, 42), message: "A fix is out. p95 latency is back under 180 ms and we're watching it for the next hour." },
      { stage: "identified", at: at(0, 10, 5), message: "A storage node in eu-west is serving reads slowly. We're moving traffic to the other two nodes." },
      { stage: "investigating", at: at(0, 9, 31), message: "Some API requests in eu-west take up to 4 seconds. We're looking into it." },
    ],
  },
];

const PAST: StatusIncident[] = [
  {
    id: "p1",
    title: "Webhook delivery delayed up to 9 minutes",
    impact: "degraded",
    components: ["Webhooks"],
    updates: [
      { stage: "resolved", at: at(3, 16, 20), message: "The backlog is cleared and new events arrive within seconds." },
      { stage: "identified", at: at(3, 15, 2), message: "A worker pool ran out of memory. We added capacity." },
      { stage: "investigating", at: at(3, 14, 48), message: "Webhook events are arriving late." },
    ],
  },
  {
    id: "p2",
    title: "Slow responses from /v2/search",
    impact: "degraded",
    components: ["API"],
    updates: [
      { stage: "resolved", at: at(3, 8, 55), message: "We rolled back a query planner change. Search is fast again." },
      { stage: "investigating", at: at(3, 8, 10), message: "Search requests are slower than usual." },
    ],
  },
  {
    id: "p3",
    title: "Builds stuck in the queue",
    impact: "outage",
    components: ["Builds"],
    updates: [
      { stage: "resolved", at: at(18, 13, 40), message: "All queued builds ran. Builds started during the outage may need a manual retry." },
      { stage: "identified", at: at(18, 12, 31), message: "The scheduler lost its lock after a failover." },
      { stage: "investigating", at: at(18, 12, 2), message: "New builds don't start." },
    ],
  },
  {
    id: "p4",
    title: "API returned 503 for 26 minutes",
    impact: "outage",
    components: ["API", "Dashboard"],
    updates: [
      { stage: "resolved", at: at(41, 2, 44), message: "A bad config push took the load balancers down. We reverted it and added a canary step to config pushes so this can't reach every region at once again." },
      { stage: "investigating", at: at(41, 2, 18), message: "The API and the dashboard return errors." },
    ],
  },
];

async function subscribe(email: string) {
  await new Promise((r) => setTimeout(r, 800));
  if (email.endsWith("@example.com")) throw new Error("rejected");
}

const VIEWS = ["Incident", "All good", "Loading", "Error"] as const;

export default function StatusPageDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Incident");
  const calm = view === "All good";

  return (
    <div className="flex min-h-[620px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <StatusPage
        key={view}
        components={calm ? COMPONENTS.map((c) => ({ ...c, status: "operational", days: c.days.map((d, i) => (i === 89 ? { ...d, status: "operational", uptime: 100, incident: undefined } : d)) })) : COMPONENTS}
        activeIncidents={calm ? [] : ACTIVE}
        pastIncidents={PAST}
        updatedAt={at(0, 10, 44)}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load system status" : null}
        onRetry={() => setView("Incident")}
        onSubscribe={subscribe}
        className="max-w-[880px]"
      />
      <div role="group" aria-label="Preview state" className="flex gap-1 rounded-lg bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className="h-7 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
```
