# Usage overview (`usage-overview`)

Install: `pnpm dlx asta-ui@latest add usage-overview`. Import from `@/components/astabyte/usage-overview`. Page: https://ui.astabyte.com/usage-overview

## API

```tsx
export interface UsageMeter {
  id: string;
  label: string;
  unit?: string;
  used: number;
  included: number;
  /** Price past the included amount: `amount` for every `per` units. */
  overage?: { amount: number; per: number };
  /** False for levels like seats or storage, which don't add up over the period. Default true. */
  cumulative?: boolean;
  compact?: boolean;
  daily: number[];
  /** Percent of included. */
  alertAt?: number | null;
}

export interface UsagePeriod {
  id: string;
  start: Date;
  days: number;
  /** Days that have passed. Equal to `days` once closed. */
  elapsed: number;
  meters: UsageMeter[];
}

export interface UsagePlan {
  name: string;
  price: number;
  /** Plan to suggest when a meter goes over. */
  upgradeTo?: string;
}

export interface UsageOverviewProps {
  plan: UsagePlan;
  /** Newest first: this month, last month, then older. */
  periods?: UsagePeriod[];
  defaultPeriod?: number;
  currency?: string;
  onPeriodChange?: (period: UsagePeriod, index: number) => void;
  /** Save an alert, null removes it. Reject to show an error. */
  onSaveAlert?: (meterId: string, threshold: number | null) => Promise<void> | void;
  onUpgrade?: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  title?: string;
  description?: ReactNode;
  className?: string;
}

export function UsageOverview({
  plan,
  periods = [],
  defaultPeriod = 0,
  currency = "USD",
  onPeriodChange,
  onSaveAlert,
  onUpgrade,
  loading,
  error,
  onRetry,
  title = "Usage",
  description = "What your workspace used this billing period, and what it will cost.",
  className,
}: UsageOverviewProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { UsageOverview, type UsageMeter, type UsagePeriod } from "@/components/astabyte/usage-overview";

// Same numbers on server and client: a small seeded wobble instead of Math.random.
const wobble = (seed: number, i: number) => 0.75 + 0.5 * Math.abs(Math.sin(seed * 12.9898 + i * 78.233));

/** Daily counts that add up to `total`, with weekends quieter. */
function counts(total: number, days: number, seed: number, grow = 0) {
  const raw = Array.from({ length: days }, (_, i) => wobble(seed, i) * (i % 7 === 5 || i % 7 === 6 ? 0.55 : 1) * (1 + (grow * i) / days));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((v) => Math.round((v / sum) * total));
}
/** A level that drifts from `from` to `to`, like seats or storage. */
const levels = (from: number, to: number, days: number, step = 1) => Array.from({ length: days }, (_, i) => Math.round((from + ((to - from) * i) / Math.max(1, days - 1)) / step) * step);

function meters(elapsed: number, scale: number, seed: number): UsageMeter[] {
  return [
    { id: "requests", label: "API requests", compact: true, used: Math.round(1_184_300 * scale), included: 1_000_000, overage: { amount: 0.5, per: 10_000 }, daily: counts(Math.round(1_184_300 * scale), elapsed, seed, 0.6), alertAt: 90 },
    { id: "seats", label: "Seats", cumulative: false, used: scale < 1 ? 7 : 8, included: 10, overage: { amount: 12, per: 1 }, daily: levels(6, scale < 1 ? 7 : 8, elapsed) },
    { id: "storage", label: "Storage", unit: "GB", cumulative: false, used: Math.round(142.6 * scale * 10) / 10, included: 250, overage: { amount: 0.1, per: 1 }, daily: levels(118 * scale, 142.6 * scale, elapsed, 0.1) },
    { id: "build", label: "Build minutes", unit: "min", used: Math.round(1_840 * scale), included: 3_000, overage: { amount: 0.8, per: 100 }, daily: counts(Math.round(1_840 * scale), elapsed, seed + 3) },
    { id: "tokens", label: "AI tokens for the docs assistant and inbox summaries", compact: true, used: Math.round(16_900_000 * scale), included: 20_000_000, overage: { amount: 2, per: 1_000_000 }, daily: counts(Math.round(16_900_000 * scale), elapsed, seed + 7, 0.3) },
  ];
}

const PERIODS: UsagePeriod[] = [
  { id: "2026-11", start: new Date(2026, 10, 14), days: 30, elapsed: 21, meters: meters(21, 1, 1) },
  { id: "2026-10", start: new Date(2026, 9, 15), days: 30, elapsed: 30, meters: meters(30, 0.78, 2) },
  { id: "2026-09", start: new Date(2026, 8, 15), days: 30, elapsed: 30, meters: [] },
];

const PLAN = { name: "Team", price: 49, upgradeTo: "Scale" };
const VIEWS = ["Usage", "Empty", "Loading", "Error"] as const;

// Pretend server: waits a moment, then saves.
const saveAlert = () => new Promise<void>((r) => setTimeout(r, 700));

export default function UsageOverviewDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Usage");
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <UsageOverview
        key={view}
        plan={PLAN}
        periods={view === "Empty" ? [{ ...PERIODS[0], elapsed: 1, meters: [] }] : PERIODS}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load usage for this period" : null}
        onRetry={() => setView("Usage")}
        onSaveAlert={saveAlert}
        onUpgrade={() => setNote("This is where the plan picker opens.")}
        className="max-w-[880px]"
      />
      <p className="min-h-4 text-[12px] text-mute" role="status" aria-live="polite">{note}</p>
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
