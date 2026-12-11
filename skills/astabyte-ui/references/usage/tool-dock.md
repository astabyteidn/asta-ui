# Tool dock (`tool-dock`)

Install: `pnpm dlx asta-ui@latest add tool-dock`. Import from `@/components/astabyte/tool-dock`. Page: https://ui.astabyte.com/tool-dock

## API

```tsx
export interface DockTool {
  id: string;
  label: string;
  icon: ReactNode;
  /** A single key such as "V" or "R". Shown in the tooltip, and pressed anywhere to pick the tool when `hotkeys` is on. */
  shortcut?: string;
  disabled?: boolean;
}

export interface ToolDockProps {
  /** Tools in order. Put the string "separator" between groups. */
  tools: (DockTool | "separator")[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Pick a tool by pressing its shortcut, unless the user is typing in a field. Default true. */
  hotkeys?: boolean;
  /** Where the tooltips open. */
  tooltip?: "top" | "bottom";
  label?: string;
  className?: string;
}

export function ToolDock({ tools, value, defaultValue, onChange, hotkeys = true, tooltip = "top", label = "Tools", className }: ToolDockProps)
```

## Example

```tsx
"use client";

import { useState, type MouseEvent } from "react";
import { Avatar } from "@/components/astabyte/avatar";
import { ToolDock, type DockTool } from "@/components/astabyte/tool-dock";

const svg = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const TOOLS: (DockTool | "separator")[] = [
  { id: "move", label: "Move", shortcut: "V", icon: svg("M5 4.5 19 10l-6 2.2L10.5 18.5z") },
  { id: "hand", label: "Hand", shortcut: "H", icon: svg("M8 11V6.5a1.5 1.5 0 0 1 3 0V11m0-1.5V5a1.5 1.5 0 0 1 3 0v5.5m0-4a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.6-2.2L4.6 15a1.5 1.5 0 0 1 2.3-1.9L8 14.5") },
  "separator",
  { id: "rect", label: "Rectangle", shortcut: "R", icon: svg("M4.5 5.5h15v13h-15z") },
  { id: "ellipse", label: "Ellipse", shortcut: "O", icon: svg("M12 4.5a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15z") },
  { id: "text", label: "Text", shortcut: "T", icon: svg("M5 6.5V5h14v1.5M12 5v14M9.5 19h5") },
  "separator",
  { id: "comment", label: "Comment", shortcut: "C", icon: svg("M5 5.5h14v10h-9l-4 3.5v-3.5H5z") },
];

const HINT: Record<string, string> = {
  move: "Click a layer to select it",
  hand: "Drag to look around",
  rect: "Click the canvas to add a rectangle",
  ellipse: "Click the canvas to add an ellipse",
  text: "Click the canvas to add text",
  comment: "Click the canvas to leave a comment",
};
const CURSOR: Record<string, string> = { move: "default", hand: "grab", text: "text" };

interface Layer {
  id: number;
  kind: string;
  x: number;
  y: number;
}

export default function ToolDockDemo() {
  const [tool, setTool] = useState("move");
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selected, setSelected] = useState(0);

  const place = (e: MouseEvent<HTMLDivElement>) => {
    if (tool === "hand") return;
    if (tool === "move") return setSelected(0);
    const r = e.currentTarget.getBoundingClientRect();
    const id = (layers.at(-1)?.id ?? 0) + 1;
    setLayers((l) => [...l.slice(-5), { id, kind: tool, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }]);
    setSelected(id);
    // Back to Move with the new layer selected, like an editor does.
    setTool("move");
  };
  const ring = (id: number) => (selected === id ? "shadow-[0_0_0_2px_var(--color-paper),0_0_0_4px_var(--color-brand)]" : "");

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-4 sm:p-8">
      <div className="relative h-[400px] w-full max-w-2xl overflow-hidden rounded-2xl bg-paper-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
        <div
          onClick={place}
          style={{ cursor: CURSOR[tool] ?? "crosshair" }}
          className="absolute inset-0 bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-ink)_14%,transparent)_1px,transparent_1px)] bg-[size:20px_20px]"
        >
          <div className="pointer-events-none absolute left-1/2 top-[45%] w-[62%] max-w-[300px] -translate-x-1/2 -translate-y-1/2">
            <p className="mb-1.5 text-[12px] text-mute">Summer poster</p>
            <div className="relative overflow-hidden rounded-md shadow-[0_18px_40px_-20px_rgb(0_0_0/0.5)]">
              <img src="/lab/art/parasol.webp" alt="" width={300} height={220} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <p className="absolute inset-x-4 top-3.5 text-[24px] font-medium leading-[1.02] tracking-[-0.04em] text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.35)]">
                Open air,
                <br />
                all summer
              </p>
            </div>
          </div>

          {layers.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-label={`Select ${l.kind}`}
              onClick={(e) => {
                if (tool !== "move") return;
                e.stopPropagation();
                setSelected(l.id);
              }}
              style={{ left: `${l.x}%`, top: `${l.y}%`, cursor: "inherit" }}
              className="absolute -translate-x-1/2 -translate-y-1/2 outline-none"
            >
              <span className={`block transition-[transform,opacity] duration-300 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none starting:scale-90 starting:opacity-0 ${l.kind === "ellipse" || l.kind === "comment" ? "rounded-full" : "rounded-[3px]"} ${ring(l.id)}`}>
                {l.kind === "rect" && <span className="block h-14 w-20 rounded-[3px] bg-brand" />}
                {l.kind === "ellipse" && <span className="block h-16 w-16 rounded-full bg-[color-mix(in_srgb,var(--color-brand)_45%,var(--color-paper))]" />}
                {l.kind === "text" && <span className="block whitespace-nowrap bg-paper px-1.5 text-[17px] font-medium tracking-[-0.02em] text-ink">From 4 June</span>}
                {l.kind === "comment" && <Avatar name="Rina Putri" size="sm" />}
              </span>
            </button>
          ))}
        </div>

        <p aria-live="polite" className="pointer-events-none absolute inset-x-0 top-4 text-center text-[13px] text-mute">
          {HINT[tool]}
        </p>
        <div className="absolute inset-x-0 bottom-5 flex justify-center">
          <ToolDock tools={TOOLS} value={tool} onChange={setTool} />
        </div>
      </div>
    </div>
  );
}
```
