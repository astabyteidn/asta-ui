# Toggle group (`toggle-group`)

Install: `pnpm dlx asta-ui@latest add toggle-group`. Import from `@/components/astabyte/toggle-group`. Page: https://ui.astabyte.com/toggle-group

## API

```tsx
export interface ToggleGroupOption {
  value: string;
  label?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** Accessible name, needed when the option is icon-only. */
  "aria-label"?: string;
}

export interface ToggleGroupSingleProps extends ToggleGroupBase {
  type?: "single";
  /** The pressed option. An empty string means none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Pressing the active option again clears it. */
  allowEmpty?: boolean;
}

export interface ToggleGroupMultipleProps extends ToggleGroupBase {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ToggleGroupProps = ToggleGroupSingleProps | ToggleGroupMultipleProps;

export function ToggleGroup(props: ToggleGroupProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { ToggleGroup } from "@/components/astabyte/toggle-group";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const ALIGN = [
  { value: "left", icon: <Icon d="M4 6h16M4 10h10M4 14h16M4 18h10" />, "aria-label": "Align left" },
  { value: "center", icon: <Icon d="M4 6h16M7 10h10M4 14h16M7 18h10" />, "aria-label": "Align centre" },
  { value: "right", icon: <Icon d="M4 6h16M10 10h10M4 14h16M10 18h10" />, "aria-label": "Align right" },
];

const STYLE = [
  { value: "bold", icon: <Icon d="M7 4.5h5.5a3.75 3.75 0 0 1 0 7.5H7ZM7 12h6.5a3.75 3.75 0 0 1 0 7.5H7Z" />, "aria-label": "Bold" },
  { value: "italic", icon: <Icon d="M10 4.5h8M6 19.5h8M14 4.5l-4 15" />, "aria-label": "Italic" },
  { value: "underline", icon: <Icon d="M7 4.5V11a5 5 0 0 0 10 0V4.5M5.5 20h13" />, "aria-label": "Underline" },
  { value: "strike", icon: <Icon d="M16.5 7.5c-.6-1.8-2.4-3-4.5-3-2.5 0-4.5 1.5-4.5 3.5 0 1.6 1 2.6 3 3.25M4 12h16M15.6 14.5c.6.6.9 1.3.9 2 0 2-2 3.5-4.5 3.5-2.2 0-4-1.2-4.6-3" />, "aria-label": "Strikethrough" },
];

const RANGES = [
  { value: "1d", label: "1D" },
  { value: "1w", label: "1W" },
  { value: "1m", label: "1M" },
  { value: "1y", label: "1Y" },
  { value: "all", label: "All" },
];

export default function ToggleGroupDemo() {
  const [align, setAlign] = useState("left");
  const [marks, setMarks] = useState<string[]>(["bold"]);
  const [range, setRange] = useState("1m");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-sm flex-col gap-8">
        <div className="rounded-xl p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
          <div className="flex flex-wrap items-center gap-2">
            <ToggleGroup type="multiple" label="Text style" size="sm" options={STYLE} value={marks} onValueChange={setMarks} />
            <ToggleGroup label="Text alignment" size="sm" options={ALIGN} value={align} onValueChange={setAlign} />
          </div>
          <p
            className="mt-4 text-[14px] leading-relaxed text-ink-2"
            style={{
              textAlign: align as "left" | "center" | "right",
              fontWeight: marks.includes("bold") ? 600 : 400,
              fontStyle: marks.includes("italic") ? "italic" : "normal",
              textDecoration: [marks.includes("underline") && "underline", marks.includes("strike") && "line-through"].filter(Boolean).join(" ") || "none",
            }}
          >
            Good tools get out of the way. You notice the work, not the buttons.
          </p>
        </div>

        <div className="flex flex-col gap-3 px-1">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] text-mute">Portfolio</span>
            <span className="text-[13px] tabular-nums text-brand">+4.2% · {RANGES.find((r) => r.value === range)?.label}</span>
          </div>
          <ToggleGroup label="Chart range" full options={RANGES} value={range} onValueChange={setRange} />
        </div>

        <p className="text-center text-[12.5px] text-mute">Style buttons stack: arrows move, Space presses. The others pick one as you arrow through.</p>
      </div>
    </div>
  );
}
```
