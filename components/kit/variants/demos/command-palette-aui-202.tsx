"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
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
  const [log, setLog] = useState("Press ⌘J or Ctrl J here, or click Search.");
  const [who, setWho] = useState("Unassigned");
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
        { id: "eng", label: "Engineering", children: ["Dimas Arya", "Bayu Pratama", "Galih Saputra"].map((p) => ({ id: p, label: p, run: () => (setWho(p), setLog(`AST-214 assigned to ${p}.`)) })) },
        { id: "design", label: "Design", children: ["Rani Putri", "Sekar Ayu"].map((p) => ({ id: p, label: p, run: () => (setWho(p), setLog(`AST-214 assigned to ${p}.`)) })) },
      ],
    },
    { id: "copy", label: "Copy link to this page", hint: "⌘L", icon: I("M6.5 9.5l3-3M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1"), run: () => setLog("Link copied.") },
  ];

  return (
    <div ref={root} onPointerEnter={() => (inside.current = true)} onPointerLeave={() => (inside.current = false)} className="relative flex min-h-[460px] w-full items-center justify-center overflow-hidden p-5 sm:p-8">
      <div className="w-full max-w-[540px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <p className="min-w-0 flex-1 truncate text-[12px] text-mute">
            {ws} <span aria-hidden>›</span> Checkout redesign
          </p>
          <Button variant="outline" size="sm" kbd="⌘J" onClick={() => setOpen(true)} iconLeft={I("M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9ZM10.5 10.5l3 3")}>
            Search
          </Button>
        </header>
        <div className="p-5 sm:p-6">
          <p className="font-mono text-[12px] text-mute">AST-214</p>
          <h3 className="mt-1 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Show saved cards before the address step</h3>
          <p className="mt-1.5 text-pretty text-[13.5px] leading-relaxed text-ink-2">Returning buyers drop off on the address form. Move saved cards up so a repeat order takes two taps.</p>
          <dl className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:grid-cols-3">
            {[
              ["Assignee", who],
              ["Theme", theme],
              ["Due", "12 Dec 2026"],
            ].map(([l, v]) => (
              <div key={l} className="rounded-[10px] bg-paper-2 px-3 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] last:max-sm:col-span-2">
                <dt className="text-[12px] text-mute">{l}</dt>
                <dd className="mt-1 truncate text-[13.5px] font-medium tracking-[-0.01em] text-ink">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="flex items-center gap-2 border-t border-line px-5 py-3 text-[12.5px] text-mute sm:px-6" aria-live="polite">
          <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
          {log}
        </p>
      </div>
      <NestedPalette open={open} onOpenChange={setOpen} commands={commands} contained />
    </div>
  );
}
