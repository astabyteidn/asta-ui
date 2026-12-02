# Checkbox (`checkbox`)

Install: `pnpm dlx asta-ui@latest add checkbox`. Import from `@/components/astabyte/checkbox`. Page: https://ui.astabyte.com/checkbox

## API

```tsx
export type CheckedState = boolean | "indeterminate";

export interface CheckboxProps {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  label?: ReactNode;
  description?: ReactNode;
  id?: string;
  name?: string;
  className?: string;
}

export function Checkbox({ checked, defaultChecked = false, onCheckedChange, disabled, label, description, id, name, className }: CheckboxProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Checkbox } from "@/components/astabyte/checkbox";

const TASKS = ["Pick the type scale", "Draw the empty states", "Tune the button press", "Write the release notes"];

export default function CheckboxDemo() {
  const [done, setDone] = useState<boolean[]>([true, false, true, false]);
  const count = done.filter(Boolean).length;
  const all = count === done.length ? true : count === 0 ? false : "indeterminate";

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="rounded-xl bg-paper p-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
          <div className="flex items-center justify-between rounded-[10px] bg-paper-2 px-3 py-2.5">
            <Checkbox label="Launch checklist" checked={all} onCheckedChange={(v) => setDone(done.map(() => v))} />
            <span className="font-mono text-[11px] tabular-nums text-mute">
              {count}/{done.length}
            </span>
          </div>
          <ul className="flex flex-col py-1">
            {TASKS.map((t, i) => (
              <li key={t} className="px-3 py-2">
                <Checkbox
                  checked={done[i]}
                  onCheckedChange={(v) => setDone(done.map((d, j) => (j === i ? v : d)))}
                  label={<span className={`transition-colors duration-300 ${done[i] ? "text-mute line-through decoration-mute/60" : ""}`}>{t}</span>}
                />
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-4 px-1">
          <Checkbox defaultChecked label="Email me about new components" description="About once a month. Unsubscribe any time." />
          <Checkbox disabled label="Disabled" />
        </div>
      </div>
    </div>
  );
}
```
