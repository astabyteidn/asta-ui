# Tabs (`tabs`)

Install: `pnpm dlx asta-ui@latest add tabs`. Import from `@/components/astabyte/tabs`. Page: https://ui.astabyte.com/tabs

## API

```tsx
export interface Tab {
  value: string;
  label: ReactNode;
  content: ReactNode;
  count?: number;
}

export interface TabsProps {
  tabs: Tab[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** `underline` (default): a bar that stretches between tabs. `pill`: a soft slab behind the active tab. */
  variant?: "underline" | "pill";
  label?: string;
  className?: string;
}

export function Tabs({ tabs, value, defaultValue, onChange, variant = "underline", label, className }: TabsProps)
```

## Example

```tsx
"use client";

import { Avatar } from "@/components/astabyte/avatar";
import { Switch } from "@/components/astabyte/switch";
import { Tabs } from "@/components/astabyte/tabs";

const STATS = [
  ["Visitors", "9,310", "↑ 18%"],
  ["Deploys", "24", "2 today"],
  ["Uptime", "99.98%", "30 days"],
];

const EVENTS = [
  ["Maya Lindqvist", "deployed checkout to production", "4m"],
  ["Jonah Reyes", "commented on the pricing page", "1h"],
  ["Priya Natarajan", "invited two people", "3h"],
];

const Overview = () => (
  <div className="grid grid-cols-3 divide-x divide-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] rounded-xl py-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
    {STATS.map(([k, v, note]) => (
      <div key={k} className="px-3 sm:px-4">
        <p className="text-[12.5px] text-mute">{k}</p>
        <p className="mt-1 text-[18px] font-medium tracking-[-0.02em] tabular-nums text-ink sm:text-[20px]">{v}</p>
        <p className="mt-0.5 text-[12px] tabular-nums text-brand">{note}</p>
      </div>
    ))}
  </div>
);

const Activity = () => (
  <ul className="flex flex-col gap-3.5">
    {EVENTS.map(([who, what, when]) => (
      <li key={who} className="flex items-center gap-3 text-[13.5px]">
        <Avatar name={who} size="xs" />
        <p className="min-w-0 flex-1 truncate text-mute">
          <span className="text-ink">{who}</span> {what}
        </p>
        <span className="text-[12.5px] tabular-nums text-mute">{when}</span>
      </li>
    ))}
  </ul>
);

const Row = ({ title, note, children }: { title: string; note: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4">
    <div>
      <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{title}</p>
      <p className="mt-0.5 text-[12.5px] text-mute">{note}</p>
    </div>
    {children}
  </div>
);

const Code = ({ children }: { children: React.ReactNode }) => (
  <pre className="-mt-2 rounded-[10px] bg-paper-2 px-4 py-3 font-mono text-[13px] text-ink-2">
    <span className="select-none text-mute">$ </span>
    {children}
  </pre>
);

export default function TabsDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-lg flex-col gap-9">
        {/* A fixed height, so the code below stays put while the panel changes. */}
        <div className="min-h-[164px]">
          <Tabs
            label="Project"
            tabs={[
              { value: "overview", label: "Overview", content: <Overview /> },
              { value: "activity", label: "Activity", count: 12, content: <Activity /> },
              {
                value: "settings",
                label: "Settings",
                content: (
                  <div className="flex flex-col gap-4">
                    <Row title="Preview builds" note="One link for every branch.">
                      <Switch defaultChecked aria-label="Preview builds" />
                    </Row>
                    <Row title="Password" note="Ask visitors for it before the site loads.">
                      <Switch aria-label="Password" />
                    </Row>
                  </div>
                ),
              },
              {
                value: "billing",
                label: "Billing",
                content: (
                  <Row title="Pro, $24 a month" note="The next invoice is on the 1st.">
                    <span className="text-[13px] tabular-nums text-ink">$24.00</span>
                  </Row>
                ),
              },
            ]}
          />
        </div>
        <Tabs
          variant="pill"
          label="Package manager"
          defaultValue="npm"
          tabs={[
            { value: "npm", label: "npm", content: <Code>npm install asta-ui</Code> },
            { value: "pnpm", label: "pnpm", content: <Code>pnpm add asta-ui</Code> },
            { value: "bun", label: "bun", content: <Code>bun add asta-ui</Code> },
          ]}
        />
      </div>
    </div>
  );
}
```
