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

const Dot = ({ c }: { c: string }) => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <circle cx="8" cy="8" r="4" fill={c} />
  </svg>
);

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

export default function SelectDemo() {
  const [status, setStatus] = useState("progress");

  return (
    <div className="flex min-h-[420px] w-full items-start justify-center p-6 pt-16 sm:p-10 sm:pt-20">
      <div className="grid w-full max-w-lg gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-ink">Status</span>
          <Select
            label="Status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "backlog", label: "Backlog", icon: <Dot c="color-mix(in srgb, var(--color-ink) 30%, transparent)" /> },
              { value: "progress", label: "In progress", icon: <Dot c="var(--color-ink-2)" /> },
              { value: "review", label: "In review", icon: <Dot c="var(--color-brand)" /> },
              { value: "done", label: "Done", icon: <Dot c="var(--color-ink)" /> },
              { value: "cancelled", label: "Cancelled", icon: <Dot c="var(--color-mute)" />, disabled: true },
            ]}
          />
          <span className="text-[12.5px] text-mute">Focus it and type to jump.</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-ink">Time zone</span>
          <Select label="Time zone" searchable placeholder="Choose a city" options={TIMEZONES} />
          <span className="text-[12.5px] text-mute">With a search box.</span>
        </div>
      </div>
    </div>
  );
}
```
