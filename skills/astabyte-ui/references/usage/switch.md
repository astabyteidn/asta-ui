# Switch (`switch`)

Install: `pnpm dlx asta-ui@latest add switch`. Import from `@/components/astabyte/switch`. Page: https://ui.astabyte.com/switch

## API

```tsx
export type SwitchSize = "sm" | "md" | "lg";

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: SwitchSize;
  disabled?: boolean;
  label?: ReactNode;
  description?: ReactNode;
  id?: string;
  /** Form field name. */
  name?: string;
  "aria-label"?: string;
  className?: string;
}

export function Switch({ checked, defaultChecked = false, onCheckedChange, size = "md", disabled, label, description, id, name, className, "aria-label": ariaLabel }: SwitchProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Switch } from "@/components/astabyte/switch";

export default function SwitchDemo() {
  const [dark, setDark] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col gap-1 rounded-xl bg-paper p-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
          <Switch className="rounded-[10px] px-3 py-3 hover:bg-paper-2" label="Push notifications" description="Mentions and replies only." defaultChecked />
          <Switch className="rounded-[10px] px-3 py-3 hover:bg-paper-2" label="Weekly digest" description="A summary every Monday." />
          <Switch
            className="rounded-[10px] px-3 py-3 hover:bg-paper-2"
            label="Dark mode"
            description={dark ? "Easy on the eyes." : "Bright and clear."}
            checked={dark}
            onCheckedChange={setDark}
          />
        </div>
        <div className="flex items-center justify-center gap-6">
          <Switch size="sm" defaultChecked aria-label="Small" />
          <Switch size="md" defaultChecked aria-label="Medium" />
          <Switch size="lg" defaultChecked aria-label="Large" />
          <Switch size="md" disabled aria-label="Disabled" />
        </div>
      </div>
    </div>
  );
}
```
