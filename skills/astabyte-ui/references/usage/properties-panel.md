# Properties panel (`properties-panel`)

Install: `pnpm dlx asta-ui@latest add properties-panel`. Import from `@/components/astabyte/properties-panel`. Page: https://ui.astabyte.com/properties-panel

## API

```tsx
export interface PropertiesPanelProps {
  /** Shown in the panel header, e.g. the selected layer's name. */
  title?: ReactNode;
  /** Small tag before the title, e.g. "Text" or "Frame". */
  kind?: string;
  /** Buttons on the right of the header. */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function PropertiesPanel({ title, kind, actions, children, className }: PropertiesPanelProps)

export interface PropSectionProps {
  title: string;
  /** A button on the right of the title, e.g. "+" to add a fill. */
  action?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}

export function PropSection({ title, action, defaultOpen = true, children }: PropSectionProps)

export interface PropRowProps {
  /** Muted label on the left. Omit it to let the fields use the full width. */
  label?: string;
  /** How many equal columns the fields share. */
  cols?: 1 | 2 | 3 | 4;
  children: ReactNode;
}

export function PropRow({ label, cols = 2, children }: PropRowProps)

export interface ScrubInputProps {
  /** A short prefix ("X", "W") or an icon. Drag it left and right to change the value. */
  label: ReactNode;
  /** Accessible name when the label is an icon or a single letter. */
  name?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  /** Decimals kept. */
  precision?: number;
  unit?: string;
  disabled?: boolean;
}

export function ScrubInput({ label, name, value, onChange, step = 1, min, max, precision = 0, unit, disabled }: ScrubInputProps)

export interface ColorFieldProps {
  /** Hex colour, "#2f54eb". */
  value: string;
  onChange: (hex: string) => void;
  name?: string;
  disabled?: boolean;
}

export function ColorField({ value, onChange, name = "Colour", disabled }: ColorFieldProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { ColorField, PropertiesPanel, PropRow, PropSection, ScrubInput } from "@/components/astabyte/properties-panel";

const Angle = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden>
    <path d="M5 19h14M5 19 15 6" />
  </svg>
);
const Corner = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden>
    <path d="M5 19v-6a8 8 0 0 1 8-8h6" />
  </svg>
);

export default function PropertiesPanelDemo() {
  const [s, setS] = useState({ x: 56, y: 64, w: 180, h: 120, r: 0, radius: 14, opacity: 100, fill: "#2f54eb", stroke: "#0a0b0a", sw: 0 });
  const on = (k: keyof typeof s) => (v: number | string) => setS((p) => ({ ...p, [k]: v }));
  return (
    <div className="flex min-h-[540px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-3xl flex-col gap-4 md:flex-row">
        <div className="relative h-[300px] min-w-0 flex-1 overflow-hidden rounded-[12px] bg-paper-2 bg-[radial-gradient(color-mix(in_srgb,var(--color-ink)_16%,transparent)_1px,transparent_1.5px)] bg-[length:16px_16px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] md:h-auto">
          <div
            className="absolute left-0 top-0 will-change-transform"
            style={{ width: s.w, height: s.h, transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg)` }}
          >
            <div
              className="h-full w-full"
              style={{
                borderRadius: s.radius,
                opacity: s.opacity / 100,
                background: s.fill,
                boxShadow: s.sw ? `inset 0 0 0 ${s.sw}px ${s.stroke}` : undefined,
              }}
            />
            {/* The selection: outline, four handles and the size. */}
            <div className="absolute -inset-1.5 shadow-[0_0_0_1.5px_var(--color-brand)]">
              {["-left-1 -top-1", "-right-1 -top-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((c) => (
                <span key={c} className={`absolute h-2 w-2 rounded-[2px] bg-white shadow-[0_0_0_1.5px_var(--color-brand)] ${c}`} />
              ))}
              <span className="absolute left-1/2 top-full mt-2.5 -translate-x-1/2 whitespace-nowrap rounded-[5px] bg-brand px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-on-brand">
                {s.w} × {s.h}
              </span>
            </div>
          </div>
          <p className="absolute bottom-3 left-3 right-3 text-[12px] text-mute">Drag a field’s label to scrub. Shift ×10, Alt ×0.1, ↑ ↓ step.</p>
        </div>
        <PropertiesPanel kind="Rect" title="Card" className="md:w-[264px] md:shrink-0">
          <PropSection title="Layout">
            <PropRow cols={2}>
              <ScrubInput label="X" value={s.x} onChange={on("x")} />
              <ScrubInput label="Y" value={s.y} onChange={on("y")} />
              <ScrubInput label="W" value={s.w} onChange={on("w")} min={1} max={400} />
              <ScrubInput label="H" value={s.h} onChange={on("h")} min={1} max={400} />
              <ScrubInput label={<Angle />} name="Rotation" value={s.r} onChange={on("r")} unit="°" min={-180} max={180} />
              <ScrubInput label={<Corner />} name="Corner radius" value={s.radius} onChange={on("radius")} min={0} max={200} />
            </PropRow>
          </PropSection>
          <PropSection title="Layer">
            <PropRow label="Opacity" cols={1}>
              <ScrubInput label="%" name="Opacity" value={s.opacity} onChange={on("opacity")} min={0} max={100} />
            </PropRow>
          </PropSection>
          <PropSection title="Fill">
            <PropRow cols={1}>
              <ColorField name="Fill" value={s.fill} onChange={on("fill")} />
            </PropRow>
          </PropSection>
          <PropSection title="Stroke" defaultOpen={false}>
            <PropRow cols={2}>
              <ColorField name="Stroke" value={s.stroke} onChange={on("stroke")} />
              <ScrubInput label="W" name="Stroke width" value={s.sw} onChange={on("sw")} min={0} max={24} />
            </PropRow>
          </PropSection>
        </PropertiesPanel>
      </div>
    </div>
  );
}
```
