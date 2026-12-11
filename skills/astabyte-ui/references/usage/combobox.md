# Combobox (`combobox`)

Install: `pnpm dlx asta-ui@latest add combobox`. Import from `@/components/astabyte/combobox`. Page: https://ui.astabyte.com/combobox

## API

```tsx
export interface ComboboxOption {
  value: string;
  label: string;
  /** Muted text on the right, e.g. a count or a shortcut. */
  hint?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SingleComboboxProps extends CommonProps {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string | null) => void;
}

export interface MultipleComboboxProps extends CommonProps {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
}

export type ComboboxProps = SingleComboboxProps | MultipleComboboxProps;

export function Combobox(props: ComboboxProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Avatar } from "@/components/astabyte/avatar";
import { Combobox, type ComboboxOption } from "@/components/astabyte/combobox";

const people = ["Maya Lindqvist", "Jonah Reyes", "Priya Natarajan", "Theo Marchetti", "Hana Okafor", "Lucas Brandt", "Sofia Alvarez"];
const assignees: ComboboxOption[] = people.map((n, i) => ({ value: n.toLowerCase().replace(" ", "-"), label: n, icon: <Avatar name={n} size="xs" />, hint: i === 3 ? "Away" : undefined, disabled: i === 3 }));

const labels: ComboboxOption[] = [
  { value: "bug", label: "Bug", hint: "24" },
  { value: "feature", label: "Feature", hint: "61" },
  { value: "design", label: "Design", hint: "17" },
  { value: "docs", label: "Documentation", hint: "9" },
  { value: "perf", label: "Performance", hint: "12" },
  { value: "a11y", label: "Accessibility", hint: "6" },
  { value: "billing", label: "Billing", hint: "4" },
];

export default function ComboboxDemo() {
  const [owner, setOwner] = useState<string | null>("priya-natarajan");
  const [tags, setTags] = useState<string[]>(["feature", "design"]);

  return (
    <div className="flex min-h-[460px] w-full items-start justify-center p-5 pt-10 sm:p-10 sm:pt-14">
      <div className="w-full max-w-[400px] rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] sm:p-6">
        <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Saved filters reset after sign-in</p>
        <p className="mt-1 text-[12.5px] text-mute">Opened yesterday by Hana Okafor</p>
        <div className="mt-5 flex flex-col gap-1.5">
          <p className="text-[13px] font-medium tracking-[-0.01em] text-ink">Assignee</p>
          <Combobox label="Assignee" placeholder="Search people…" options={assignees} value={owner} onChange={setOwner} emptyText="No one by that name" />
        </div>
        <div className="mt-4 flex flex-col gap-1.5">
          <p className="text-[13px] font-medium tracking-[-0.01em] text-ink">Labels</p>
          <Combobox multiple label="Labels" placeholder="Add labels…" options={labels} value={tags} onChange={setTags} />
        </div>
      </div>
    </div>
  );
}
```
