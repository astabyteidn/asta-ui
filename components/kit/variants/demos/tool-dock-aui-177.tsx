"use client";

import { useState } from "react";
import { ToolRail, type RailTool } from "@/components/kit/variants/tool-dock-aui-177";

const i = (d: string) => (
  <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const TOOLS: (RailTool | "separator")[] = [
  { id: "move", label: "Move", shortcut: "V", icon: i("M4 3l10 5-4.5 1.5L8 14z") },
  { id: "hand", label: "Hand", shortcut: "H", icon: i("M6 9V4.5a1.2 1.2 0 0 1 2.4 0V8M8.4 8V3.5a1.2 1.2 0 0 1 2.4 0V8M10.8 8V4.5a1.2 1.2 0 0 1 2.4 0v5.5a5 5 0 0 1-5 5h-.6a4.5 4.5 0 0 1-3.7-2l-2-3a1.2 1.2 0 0 1 2-1.3L6 10") },
  "separator",
  {
    id: "frame",
    label: "Frame",
    icon: i("M5 2v14M13 2v14M2 5h14M2 13h14"),
    options: [
      { id: "frame", label: "Frame", shortcut: "F", icon: i("M5 2v14M13 2v14M2 5h14M2 13h14") },
      { id: "section", label: "Section", shortcut: "S", icon: i("M2.5 4.5h13v10h-13zM2.5 7.5h6") },
    ],
  },
  {
    id: "shape",
    label: "Shape",
    icon: i("M3 3h12v12H3z"),
    options: [
      { id: "rect", label: "Rectangle", shortcut: "R", icon: i("M3 3h12v12H3z") },
      { id: "ellipse", label: "Ellipse", shortcut: "O", icon: i("M9 15.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z") },
      { id: "line", label: "Line", shortcut: "L", icon: i("M3 15 15 3") },
      { id: "arrow", label: "Arrow", shortcut: "A", icon: i("M3 15 15 3M8 3h7v7") },
    ],
  },
  { id: "pen", label: "Pen", shortcut: "P", icon: i("M3 15l2.5-.6L14 6a1.4 1.4 0 0 0-2-2l-8.4 8.5zM10.5 5.5l2 2") },
  { id: "text", label: "Text", shortcut: "T", icon: i("M3.5 4V3h11v1M9 3v12M6.5 15h5") },
  "separator",
  { id: "comment", label: "Comment", shortcut: "C", icon: i("M3 3.5h12v8.5H8l-3.5 3v-3H3z") },
];

const NAMES: Record<string, string> = { move: "Move", hand: "Hand", frame: "Frame", section: "Section", rect: "Rectangle", ellipse: "Ellipse", line: "Line", arrow: "Arrow", pen: "Pen", text: "Text", comment: "Comment" };

export default function Demo() {
  const [tool, setTool] = useState("move");
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="relative flex h-[440px] w-full max-w-[680px] overflow-hidden rounded-[14px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(color-mix(in_srgb,var(--color-ink)_14%,transparent)_1px,transparent_1px)] bg-[size:18px_18px]" />
        <div className="relative z-10 self-center pl-3">
          <ToolRail tools={TOOLS} value={tool} onChange={setTool} label="Canvas tools" />
        </div>
        <div aria-hidden className="relative m-auto h-40 w-56 rounded-[10px] bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.08),0_12px_32px_-16px_rgb(0_0_0/0.25)] sm:h-48 sm:w-72">
          <span className="absolute -top-5 left-0 text-[11px] text-mute">Landing / Hero</span>
          <span className="absolute left-5 top-6 h-3 w-24 rounded bg-ink" />
          <span className="absolute left-5 top-12 h-2 w-36 rounded bg-[color-mix(in_srgb,var(--color-ink)_18%,transparent)]" />
          <span className="absolute bottom-6 left-5 h-7 w-20 rounded-[6px] bg-brand" />
        </div>
        <p className="absolute bottom-3 right-3 z-10 rounded-[7px] bg-paper px-2.5 py-1 text-[12px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" aria-live="polite">
          Tool: <span className="font-medium text-ink">{NAMES[tool]}</span> · press R, O, L or A
        </p>
      </div>
    </div>
  );
}
