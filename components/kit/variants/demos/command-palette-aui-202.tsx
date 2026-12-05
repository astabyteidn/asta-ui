"use client";

import { useEffect, useRef, useState } from "react";
import { NestedPalette, type NestedCommand } from "@/components/kit/variants/command-palette-aui-202";

const I = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("System");
  const [ws, setWs] = useState("Astabyte Studio");
  const [log, setLog] = useState("Press ⌘J or Ctrl J here, or use the button.");
  const root = useRef<HTMLDivElement>(null);
  const inside = useRef(false);

  // ⌘J / Ctrl J toggles it, only while the pointer or focus is in this preview (the docs own ⌘K).
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const here = inside.current || root.current?.contains(document.activeElement);
      if (here && (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);

  const commands: NestedCommand[] = [
    { id: "new", label: "Create project", hint: "N", icon: I("M8 3v10M3 8h10"), run: () => setLog("Created “Untitled project”.") },
    {
      id: "theme",
      label: "Change theme",
      hint: theme,
      icon: I("M8 2.5a5.5 5.5 0 1 0 0 11V2.5Z M8 2.5a5.5 5.5 0 0 1 0 11"),
      childPlaceholder: "Pick a theme",
      children: ["Light", "Dark", "System"].map((t) => ({
        id: t,
        label: t,
        hint: t === theme ? "Current" : undefined,
        run: () => {
          setTheme(t);
          setLog(`Theme set to ${t}.`);
        },
      })),
    },
    {
      id: "ws",
      label: "Switch workspace",
      hint: ws,
      icon: I("M2.5 3.5h11v9h-11zM2.5 6.5h11"),
      children: ["Astabyte Studio", "Astabyte Labs", "Kopi Kita x Astabyte"].map((w) => ({
        id: w,
        label: w,
        hint: w === ws ? "Current" : undefined,
        run: () => {
          setWs(w);
          setLog(`Switched to ${w}.`);
        },
      })),
    },
    {
      id: "assign",
      label: "Assign issue to…",
      icon: I("M8 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3.5 13.5c.6-2 2.3-3 4.5-3s3.9 1 4.5 3"),
      childPlaceholder: "Search people",
      children: [
        { id: "eng", label: "Engineering", children: ["Dimas Arya", "Bayu Pratama", "Galih Saputra"].map((p) => ({ id: p, label: p, run: () => setLog(`AST-214 assigned to ${p}.`) })) },
        { id: "design", label: "Design", children: ["Rani Putri", "Sekar Ayu"].map((p) => ({ id: p, label: p, run: () => setLog(`AST-214 assigned to ${p}.`) })) },
      ],
    },
    { id: "copy", label: "Copy link to this page", hint: "⌘L", icon: I("M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1"), run: () => setLog("Link copied.") },
  ];

  return (
    <div ref={root} onPointerEnter={() => (inside.current = true)} onPointerLeave={() => (inside.current = false)} className="relative flex min-h-[460px] w-full items-center justify-center overflow-hidden p-5 sm:p-8">
      <div className="w-full max-w-[520px] text-center">
        <p className="text-[12px] text-mute">
          {ws} · {theme} theme
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mx-auto mt-3 flex h-10 w-full max-w-[360px] items-center gap-2.5 rounded-[9px] bg-paper px-3 text-left text-[14px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_rgb(0_0_0/0.05)] outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
            <circle cx="7" cy="7" r="4.5" />
            <path d="m10.5 10.5 3 3" />
          </svg>
          <span className="flex-1">Open command palette</span>
          <kbd className="rounded-[5px] bg-paper-2 px-1.5 py-0.5 font-sans text-[11.5px] text-mute">⌘J</kbd>
        </button>
        <p className="mt-4 text-[13px] text-ink-2" aria-live="polite">
          {log}
        </p>
      </div>
      <NestedPalette open={open} onOpenChange={setOpen} commands={commands} contained />
    </div>
  );
}
