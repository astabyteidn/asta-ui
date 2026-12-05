# Feature flags (`feature-flags`)

Install: `pnpm dlx asta-ui@latest add feature-flags`. Import from `@/components/astabyte/feature-flags`. Page: https://ui.astabyte.com/feature-flags

## API

```tsx
export type FlagEnv = "development" | "staging" | "production";

export interface FlagRule {
  id: string;
  /** e.g. "Workspace plan" "ends with" "@astabyte.com". */
  attribute: string;
  operator: string;
  value: string;
}

export interface FeatureFlag {
  /** Lowercase with dashes, e.g. "new-checkout". */
  key: string;
  name: string;
  description?: string;
  owner: string;
  updated: Date;
  envs: Record<FlagEnv, { on: boolean; rollout: number }>;
  rules?: FlagRule[];
}

export interface FlagChange {
  env?: FlagEnv;
  on?: boolean;
  rollout?: number;
  rules?: FlagRule[];
}

export type NewFeatureFlag = { key: string; name: string };

export type FlagAttribute = { label: string; operators: string[]; placeholder: string };

export interface FeatureFlagsProps {
  defaultFlags?: FeatureFlag[];
  /** Save a change on your server. Reject to roll it back and show an error. */
  onUpdate?: (key: string, change: FlagChange) => Promise<unknown> | void;
  /** Create the flag and return it. Reject to show an error. */
  onCreate?: (input: NewFeatureFlag) => Promise<FeatureFlag> | FeatureFlag;
  attributes?: FlagAttribute[];
  defaultEnv?: FlagEnv;
  /** Days without a change before a flag counts as stale. */
  staleDays?: number;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  title?: string;
  description?: ReactNode;
  className?: string;
}

export function FeatureFlags({
  defaultFlags = [],
  onUpdate,
  onCreate,
  attributes = DEFAULT_ATTRS,
  defaultEnv = "staging",
  staleDays = 30,
  loading,
  error,
  onRetry,
  title = "Feature flags",
  description = "Ship code dark and turn it on per environment.",
  className,
}: FeatureFlagsProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { FeatureFlags, type FeatureFlag, type FlagChange, type NewFeatureFlag } from "@/components/astabyte/feature-flags";

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY);
const env = (dev: [boolean, number], stg: [boolean, number], prod: [boolean, number]) => ({
  development: { on: dev[0], rollout: dev[1] },
  staging: { on: stg[0], rollout: stg[1] },
  production: { on: prod[0], rollout: prod[1] },
});

const FLAGS: FeatureFlag[] = [
  {
    key: "new-checkout",
    name: "New checkout",
    description: "One-page checkout with saved cards and QRIS.",
    owner: "Rani Putri",
    updated: new Date(Date.now() - 2 * 3_600_000),
    envs: env([true, 100], [true, 100], [true, 25]),
    rules: [
      { id: "r1", attribute: "Workspace plan", operator: "is", value: "Growth" },
      { id: "r2", attribute: "Email", operator: "ends with", value: "@astabyte.com" },
    ],
  },
  {
    key: "ai-summaries",
    name: "AI summaries in the inbox",
    description: "Summarise long threads at the top of each conversation.",
    owner: "Dimas Arya",
    updated: ago(3),
    envs: env([true, 100], [true, 50], [false, 0]),
    rules: [{ id: "r3", attribute: "Country", operator: "is", value: "ID" }],
  },
  {
    key: "usage-billing-v2",
    name: "Usage billing v2",
    description: "Meter seats and API calls separately. This one fails to save in the demo, so you can see the rollback.",
    owner: "Sekar Ayu",
    updated: ago(9),
    envs: env([true, 100], [false, 100], [false, 0]),
  },
  {
    key: "dark-mode-editor",
    name: "Dark mode for the canvas editor",
    owner: "Bayu Pratama",
    updated: ago(14),
    envs: env([true, 100], [true, 100], [true, 100]),
  },
  {
    key: "workspace-audit-log-export-to-object-storage",
    name: "Export the workspace audit log to object storage every night, with retention rules per plan",
    description: "Writes a gzipped JSON file per day to the customer's bucket. Needs the storage connector to be set up first, and only runs for workspaces on the Scale plan or above.",
    owner: "Rani Putri",
    updated: ago(21),
    envs: env([true, 100], [true, 10], [false, 0]),
    rules: [{ id: "r4", attribute: "Workspace plan", operator: "is not", value: "Starter" }],
  },
  {
    key: "legacy-invoices",
    name: "Legacy invoice layout",
    description: "Old PDF layout kept for a few customers. Safe to remove once they move.",
    owner: "Dimas Arya",
    updated: ago(64),
    envs: env([false, 0], [false, 0], [true, 5]),
  },
  {
    key: "onboarding-checklist",
    name: "Onboarding checklist",
    description: "Five-step checklist on the first dashboard visit.",
    owner: "Sekar Ayu",
    updated: ago(41),
    envs: env([true, 100], [true, 100], [true, 100]),
  },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Pretend server: saves after a moment, but always refuses usage-billing-v2.
async function update(key: string, change: FlagChange) {
  await wait(600);
  if (key === "usage-billing-v2" && !change.rules) throw new Error("Server refused");
}

async function create({ key, name }: NewFeatureFlag): Promise<FeatureFlag> {
  await wait(700);
  const off = { on: false, rollout: 100 };
  return { key, name, owner: "Rani Putri", updated: new Date(), rules: [], envs: { development: off, staging: off, production: off } };
}

const VIEWS = ["Flags", "Empty", "Loading", "Error"] as const;

export default function FeatureFlagsDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Flags");

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center justify-center gap-5 p-4 sm:p-10">
      <FeatureFlags
        key={view}
        defaultFlags={view === "Flags" ? FLAGS : []}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load your feature flags" : null}
        onRetry={() => setView("Flags")}
        onUpdate={update}
        onCreate={create}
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
