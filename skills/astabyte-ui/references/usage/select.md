# Select (`select`)

Install: `pnpm dlx asta-ui@latest add select`. Import from `@/components/astabyte/select`. Page: https://ui.astabyte.com/select

## API

```tsx
export interface SelectOption {
  value: string;
  label: string;
  icon?: ReactNode;
  hint?: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  /** Adds a filter box at the top of the list. */
  searchable?: boolean;
  label?: string;
  size?: "sm" | "md";
  /** Form field name (submits the value with a form). */
  name?: string;
  disabled?: boolean;
  className?: string;
}

export function Select(props: SelectProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Select } from "@/components/astabyte/select";

/** A progress ring: how far along the work is. */
const Ring = ({ p }: { p: number }) => (
  <svg viewBox="0 0 16 16" fill="none" className={p > 0 ? "text-brand" : "text-mute"} aria-hidden>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray={p === 0 ? "2.2 1.57" : undefined} />
    {p > 0 && <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="4" pathLength={1} strokeDasharray={`${p} 1`} transform="rotate(-90 8 8)" />}
  </svg>
);
const Solid = ({ d, className }: { d: string; className: string }) => (
  <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
    <circle cx="8" cy="8" r="6.75" fill="currentColor" />
    <path d={d} stroke="var(--color-paper)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const STATUS = [
  { value: "backlog", label: "Backlog", icon: <Ring p={0} /> },
  { value: "progress", label: "In progress", icon: <Ring p={0.5} /> },
  { value: "review", label: "In review", icon: <Ring p={0.75} /> },
  { value: "done", label: "Done", icon: <Solid className="text-brand" d="m5.2 8.2 2 2 3.6-4.2" /> },
  { value: "cancelled", label: "Cancelled", icon: <Solid className="text-mute" d="m6 6 4 4m0-4-4 4" />, disabled: true },
];

const TIMEZONES = [
  { value: "utc", label: "UTC", hint: "+00:00" },
  { value: "london", label: "London", hint: "+00:00" },
  { value: "berlin", label: "Berlin", hint: "+01:00" },
  { value: "dubai", label: "Dubai", hint: "+04:00" },
  { value: "jakarta", label: "Jakarta", hint: "+07:00" },
  { value: "singapore", label: "Singapore", hint: "+08:00" },
  { value: "tokyo", label: "Tokyo", hint: "+09:00" },
  { value: "sydney", label: "Sydney", hint: "+10:00" },
  { value: "new-york", label: "New York", hint: "−05:00" },
  { value: "san-francisco", label: "San Francisco", hint: "−08:00" },
];

const Row = ({ title, note, children }: { title: string; note: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 px-5 py-4">
    <div className="min-w-0">
      <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{title}</p>
      <p className="mt-0.5 text-[12.5px] text-mute">{note}</p>
    </div>
    <div className="w-[172px] shrink-0">{children}</div>
  </div>
);

export default function SelectDemo() {
  const [status, setStatus] = useState("progress");

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-5 pt-14 sm:p-10 sm:pt-16">
      <div className="w-full max-w-md divide-y divide-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <p className="px-5 py-4 text-[15px] font-medium tracking-[-0.01em] text-ink">Launch the new site</p>
        <Row title="Status" note="For your team.">
          <Select label="Status" value={status} onChange={setStatus} options={STATUS} />
        </Row>
        <Row title="Time zone" note="For due dates.">
          <Select label="Time zone" searchable defaultValue="jakarta" options={TIMEZONES} />
        </Row>
      </div>
    </div>
  );
}
```
