# Model picker (`model-picker`)

Install: `pnpm dlx asta-ui@latest add model-picker`. Import from `@/components/astabyte/model-picker`. Page: https://ui.astabyte.com/model-picker

## API

```tsx
export interface ModelOption {
  value: string;
  label: string;
  /** Family heading the model sits under, e.g. "Astra 2". Models keep their order inside a group. */
  group?: string;
  /** One line about what it is good at. */
  hint?: string;
  /** Short tag next to the name in the trigger, e.g. "Pro" or "Fast". */
  tag?: string;
  /** 1 to 5. */
  speed: number;
  /** 1 to 5. */
  intelligence: number;
  /** Context window label, e.g. "200K". */
  context?: string;
  isNew?: boolean;
  disabled?: boolean;
  /** Why it is disabled, shown instead of the hint. */
  disabledReason?: string;
}

export interface ModelPickerProps {
  models: ModelOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Accessible name of the trigger and the list. */
  label?: string;
  /** Show a search field at the top of the list. Default true. */
  searchable?: boolean;
  /** `field` is a bordered select, `chip` a quiet trigger for toolbars (e.g. inside a prompt composer). */
  variant?: "field" | "chip";
  /** Where the list opens. Default bottom. */
  side?: "bottom" | "top";
  align?: "start" | "end";
  /** Form field name, submitted as a hidden input. */
  name?: string;
  disabled?: boolean;
  className?: string;
}

export function ModelPicker({
  models,
  value,
  defaultValue,
  onChange,
  label = "Model",
  searchable = true,
  variant = "field",
  side = "bottom",
  align = "start",
  name,
  disabled,
  className,
}: ModelPickerProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { ModelPicker, type ModelOption } from "@/components/astabyte/model-picker";

const MODELS: ModelOption[] = [
  { value: "astra-2-pro", label: "Astra 2 Pro", group: "Astra 2", hint: "Deep reasoning for long, hard work", speed: 2, intelligence: 5, context: "1M", isNew: true },
  { value: "astra-2", label: "Astra 2", group: "Astra 2", tag: "Default", hint: "Everyday writing and code", speed: 4, intelligence: 4, context: "400K" },
  { value: "astra-2-mini", label: "Astra 2 Mini", group: "Astra 2", hint: "Quick answers and summaries", speed: 5, intelligence: 3, context: "200K" },
  { value: "astra-fast", label: "Astra Fast", group: "Realtime", hint: "Voice and autocomplete", speed: 5, intelligence: 2, context: "32K" },
  { value: "astra-vision", label: "Astra Vision", group: "Realtime", hint: "Screenshots, charts and scans", speed: 3, intelligence: 4, context: "128K" },
  { value: "astra-1-5", label: "Astra 1.5", group: "Older", speed: 3, intelligence: 3, context: "128K", disabled: true, disabledReason: "Retired on 1 December" },
];

export default function ModelPickerDemo() {
  const [model, setModel] = useState("astra-2");
  const m = MODELS.find((x) => x.value === model)!;

  return (
    <div className="flex min-h-[640px] w-full justify-center p-4 pt-10 sm:p-10">
      <div className="h-fit w-full max-w-[420px] rounded-2xl bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <p className="text-[16px] font-medium tracking-[-0.02em] text-ink">Default model</p>
        <p className="mb-4 mt-0.5 text-[13.5px] text-mute">New chats start on this one.</p>
        <ModelPicker models={MODELS} value={model} onChange={setModel} name="model" />

        <dl className="mt-5 space-y-3.5 text-[13.5px]">
          {[
            ["Speed", m.speed],
            ["Intelligence", m.intelligence],
          ].map(([name, n]) => (
            <div key={name} className="grid grid-cols-[96px_1fr_auto] items-center gap-3">
              <dt className="text-mute">{name}</dt>
              <dd aria-hidden className="h-1.5 overflow-hidden rounded-full bg-ink/8">
                <span style={{ transform: `scaleX(${Number(n) / 5})` }} className="block h-full origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none" />
              </dd>
              <dd className="tabular-nums text-ink">{n} of 5</dd>
            </div>
          ))}
          <div className="flex items-center justify-between">
            <dt className="text-mute">Context window</dt>
            <dd className="tabular-nums text-ink">{m.context} tokens</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
```
