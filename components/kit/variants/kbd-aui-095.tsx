"use client";

import { useId, useState, type CSSProperties } from "react";
import { Button } from "@/components/kit/button";
import { Kbd } from "@/components/kit/kbd";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui095-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui095 * { animation: none !important; transition: none !important } }
`;
const rise = (i: number): CSSProperties => ({ animation: `aui095-in .4s ${EASE} ${i * 30}ms both` });

export type ShortcutPlatform = "mac" | "windows";

export interface ShortcutEntry {
  /** What the shortcut does, e.g. "Open search". */
  label: string;
  /**
   * One chord per step. `[["Mod", "K"]]` is one combo, `[["G"], ["I"]]` is G then I. `Mod`, `Alt` and `Shift`
   * are written once and shown per platform.
   */
  keys: string[][];
}

export interface ShortcutGroup {
  title: string;
  items: ShortcutEntry[];
}

export interface ShortcutSheetProps {
  groups?: ShortcutGroup[];
  title?: string;
  platform?: ShortcutPlatform;
  defaultPlatform?: ShortcutPlatform;
  onPlatformChange?: (p: ShortcutPlatform) => void;
  className?: string;
}

const GROUPS: ShortcutGroup[] = [
  {
    title: "General",
    items: [
      { label: "Open search", keys: [["Mod", "K"]] },
      { label: "Show shortcuts", keys: [["?"]] },
      { label: "Toggle sidebar", keys: [["Mod", "\\"]] },
      { label: "Open settings", keys: [["Mod", ","]] },
    ],
  },
  {
    title: "Go to",
    items: [
      { label: "Inbox", keys: [["G"], ["I"]] },
      { label: "Projects", keys: [["G"], ["P"]] },
      { label: "Invoices", keys: [["G"], ["V"]] },
    ],
  },
  {
    title: "Editing",
    items: [
      { label: "Bold", keys: [["Mod", "B"]] },
      { label: "Insert link", keys: [["Mod", "Shift", "L"]] },
      { label: "Undo", keys: [["Mod", "Z"]] },
      { label: "Redo", keys: [["Mod", "Shift", "Z"]] },
    ],
  },
  {
    title: "Tasks",
    items: [
      { label: "New task", keys: [["C"]] },
      { label: "Assign to me", keys: [["I"]] },
      { label: "Move to done", keys: [["Alt", "D"]] },
      { label: "Archive", keys: [["E"]] },
    ],
  },
];

const MAP: Record<ShortcutPlatform, Record<string, string>> = {
  mac: { Mod: "⌘", Alt: "⌥", Shift: "⇧", Enter: "↵" },
  windows: { Mod: "Ctrl", Alt: "Alt", Shift: "Shift", Enter: "Enter" },
};
const SPOKEN: Record<string, string> = { Mod: "Command", "⌘": "Command", "⌥": "Option", "⇧": "Shift", "\\": "Backslash", ",": "Comma", "?": "Question mark" };

/**
 * aui-095 · A keyboard shortcut sheet. Signature: grouped shortcuts in a two-column grid, a Mac / Windows switch that
 * rewrites every modifier at once, sequences read as "G then I", and a filter that matches the action or the key.
 */
export function ShortcutSheet({ groups = GROUPS, title = "Keyboard shortcuts", platform, defaultPlatform = "mac", onPlatformChange, className }: ShortcutSheetProps) {
  const id = useId();
  const [inner, setInner] = useState<ShortcutPlatform>(defaultPlatform);
  const [q, setQ] = useState("");
  const os = platform ?? inner;
  const setOs = (p: ShortcutPlatform) => {
    if (platform === undefined) setInner(p);
    onPlatformChange?.(p);
  };
  const show = (k: string) => MAP[os][k] ?? k;
  const speak = (keys: string[][]) =>
    keys.map((c) => c.map((k) => (os === "windows" && k === "Mod" ? "Control" : SPOKEN[k] ?? show(k))).join(" plus ")).join(", then ");

  const needle = q.trim().toLowerCase();
  const filtered = groups
    .map((g) => ({
      ...g,
      items: g.items.filter((it) => !needle || it.label.toLowerCase().includes(needle) || it.keys.flat().some((k) => show(k).toLowerCase() === needle || k.toLowerCase() === needle)),
    }))
    .filter((g) => g.items.length);

  return (
    <section aria-labelledby={`${id}-t`} className={cx("aui095 w-full max-w-[680px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui095" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-center gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
        <div className="mr-auto min-w-0">
          <h2 id={`${id}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] text-mute">Press ? anywhere to open this sheet.</p>
        </div>
        <div role="radiogroup" aria-label="Keyboard" className="inline-flex rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {(["mac", "windows"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={os === p}
              tabIndex={os === p ? 0 : -1}
              onClick={() => setOs(p)}
              onKeyDown={(e) => {
                if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  const n = p === "mac" ? "windows" : "mac";
                  setOs(n);
                  (e.currentTarget.parentElement?.querySelector(`[data-os=${n}]`) as HTMLElement | null)?.focus();
                }
              }}
              data-os={p}
              className={cx(
                "h-7 rounded-[7px] px-3 text-[12.5px] font-medium text-mute transition-[background-color,color,box-shadow] duration-150 hover:text-ink aria-checked:bg-paper aria-checked:text-ink aria-checked:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]",
                FOCUS,
              )}
            >
              {p === "mac" ? "Mac" : "Windows"}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-[200px]">
          <label htmlFor={`${id}-q`} className="sr-only">
            Filter shortcuts
          </label>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="10.75" cy="10.75" r="6.75" />
            <path d="m15.75 15.75 4.75 4.75" />
          </svg>
          <input
            id={`${id}-q`}
            type="search"
            name="shortcut-filter"
            autoComplete="off"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && q) {
                e.stopPropagation();
                setQ("");
              }
            }}
            placeholder="e.g. link or K"
            className="h-9 w-full rounded-[8px] bg-paper pl-8 pr-3 text-[16px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] outline-none transition-[box-shadow] duration-150 placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] sm:text-[13.5px]"
          />
        </div>
      </header>

      {filtered.length ? (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-x-8 gap-y-6 border-t border-line p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:p-6">
          {filtered.map((g) => (
            <div key={g.title}>
              <h3 className="mb-1 text-[12px] font-medium text-mute">{g.title}</h3>
              <dl>
                {g.items.map((it, i) => (
                  <div key={it.label} className="-mx-2 flex min-h-11 items-center justify-between gap-3 rounded-[8px] px-2 py-1.5 transition-[background-color] duration-150 hover:bg-paper-2/70" style={rise(i)}>
                    <dt className="min-w-0 text-[13.5px] text-ink-2">{it.label}</dt>
                    <dd className="flex shrink-0 items-center gap-1" aria-label={speak(it.keys)}>
                      {it.keys.map((chord, ci) => (
                        <span key={ci} className="inline-flex items-center gap-1" aria-hidden>
                          {ci > 0 && <span className="px-0.5 text-[11.5px] text-mute">then</span>}
                          {chord.map((k) => (
                            <Kbd key={k} size="sm" className="min-w-6 px-1.5">
                              {show(k)}
                            </Kbd>
                          ))}
                        </span>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      ) : (
        <div className="border-t border-line px-5 py-12 text-center">
          <p className="text-[14px] font-medium text-ink">No shortcut for “{q.trim()}”</p>
          <p className="mt-1 text-[13px] text-mute">Try an action like “archive”, or a single key.</p>
          <Button size="sm" variant="outline" className="mt-4" onClick={() => setQ("")}>
            Clear filter
          </Button>
        </div>
      )}
    </section>
  );
}

export default ShortcutSheet;
