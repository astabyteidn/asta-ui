"use client";

import { useState, type KeyboardEvent } from "react";
import { Button } from "@/components/kit/button";
import { Kbd } from "@/components/kit/kbd";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui096-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@keyframes aui096-cap { from { opacity: 0; transform: translateY(-3px) scale(.92) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui096 * { animation: none !important; transition: none !important } }
`;

export interface RecordableCommand {
  id: string;
  label: string;
  /** Current keys, e.g. ["⌘", "K"]. Empty means not set. */
  keys: string[];
  /** Keys it ships with, for "Reset". */
  defaultKeys?: string[];
}

export interface ShortcutRecorderProps {
  commands?: RecordableCommand[];
  title?: string;
  /** Fires with the new list whenever a binding changes. */
  onChange?: (commands: RecordableCommand[]) => void;
  className?: string;
}

const COMMANDS: RecordableCommand[] = [
  { id: "search", label: "Open search", keys: ["⌘", "K"], defaultKeys: ["⌘", "K"] },
  { id: "new", label: "New invoice", keys: ["⇧", "⌘", "N"], defaultKeys: ["⇧", "⌘", "N"] },
  { id: "send", label: "Send invoice", keys: ["⌘", "↵"], defaultKeys: ["⌘", "↵"] },
  { id: "export", label: "Export to CSV", keys: [], defaultKeys: [] },
  { id: "sidebar", label: "Toggle sidebar", keys: ["⌘", "B"], defaultKeys: ["⌘", "\\"] },
];

const MOD_ORDER = ["⌃", "⌥", "⇧", "⌘"];
const NAMED: Record<string, string> = { Enter: "↵", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", " ": "Space", Tab: "Tab", Delete: "Del" };
const MODS = new Set(["Meta", "Control", "Alt", "Shift"]);

function modsOf(e: KeyboardEvent) {
  const m: string[] = [];
  if (e.ctrlKey) m.push("⌃");
  if (e.altKey) m.push("⌥");
  if (e.shiftKey) m.push("⇧");
  if (e.metaKey) m.push("⌘");
  return m;
}
/** The printed key, using `code` so Option and Shift don't turn letters into symbols. */
function keyOf(e: KeyboardEvent) {
  if (NAMED[e.key]) return NAMED[e.key];
  if (/^Key[A-Z]$/.test(e.code)) return e.code.slice(3);
  if (/^Digit\d$/.test(e.code)) return e.code.slice(5);
  if (/^F\d{1,2}$/.test(e.key)) return e.key;
  return e.key.length === 1 ? e.key.toUpperCase() : e.key;
}
const same = (a: string[], b: string[]) => a.length === b.length && a.every((k, i) => k === b[i]);
const isMod = (k: string) => MOD_ORDER.includes(k);

/**
 * aui-096 · A shortcut recorder. Signature: click a binding and press the new keys. Caps light up as you hold them,
 * a clash with another command asks before it swaps, Backspace clears, Esc cancels, and changed rows offer Reset.
 */
export function ShortcutRecorder({ commands = COMMANDS, title = "Customise shortcuts", onChange, className }: ShortcutRecorderProps) {
  const [list, setList] = useState(commands);
  const [rec, setRec] = useState<string | null>(null);
  const [held, setHeld] = useState<string[]>([]);
  const [clash, setClash] = useState<{ id: string; keys: string[]; with: string } | null>(null);
  const [hint, setHint] = useState("");

  const commit = (next: RecordableCommand[], msg: string) => {
    setList(next);
    onChange?.(next);
    setHint(msg);
  };
  const stop = () => {
    setRec(null);
    setHeld([]);
  };
  const label = (id: string) => list.find((c) => c.id === id)?.label ?? "";

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (rec !== id) return;
    if (e.key === "Tab") {
      stop();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    const mods = modsOf(e);
    if (MODS.has(e.key)) {
      setHeld(mods);
      return;
    }
    if (!mods.length && e.key === "Escape") {
      stop();
      setHint("Kept the old shortcut.");
      return;
    }
    if (!mods.length && e.key === "Backspace") {
      stop();
      commit(
        list.map((c) => (c.id === id ? { ...c, keys: [] } : c)),
        `Cleared the shortcut for ${label(id)}.`,
      );
      return;
    }
    const keys = [...mods, keyOf(e)];
    // A lone letter would fire while typing, so ask for a modifier unless it's a function key.
    if (!mods.length && !/^F\d/.test(keys[0])) {
      setHeld(keys);
      setHint("Add ⌘, ⌃ or ⌥ so it doesn't fire while you type.");
      return;
    }
    stop();
    const other = list.find((c) => c.id !== id && same(c.keys, keys));
    if (other) {
      setClash({ id, keys, with: other.id });
      setHint("");
      return;
    }
    commit(
      list.map((c) => (c.id === id ? { ...c, keys } : c)),
      `${label(id)} is now ${keys.join(" ")}.`,
    );
  };
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (rec === id && MODS.has(e.key)) setHeld(modsOf(e));
  };

  const swap = () => {
    if (!clash) return;
    commit(
      list.map((c) => (c.id === clash.id ? { ...c, keys: clash.keys } : c.id === clash.with ? { ...c, keys: [] } : c)),
      `${label(clash.id)} took ${clash.keys.join(" ")}. ${label(clash.with)} has no shortcut now.`,
    );
    setClash(null);
  };

  return (
    <section aria-label={title} className={cx("aui096 w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui096" precedence="asta">
        {CSS}
      </style>
      <header className="p-5 pb-3 sm:p-6 sm:pb-3">
        <h2 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h2>
        <p className="mt-0.5 text-[13px] text-mute">Click a shortcut, then press the new keys.</p>
      </header>
      <ul className="px-2 pb-2 sm:px-3">
        {list.map((c) => {
          const on = rec === c.id;
          const changed = !!c.defaultKeys && !same(c.keys, c.defaultKeys);
          const caps = on ? held : c.keys;
          return (
            <li key={c.id} className={cx("rounded-[10px] px-3 py-1.5 transition-[background-color] duration-150", on ? "bg-paper-2/70" : "hover:bg-paper-2/70")}>
              <div className="flex min-h-11 items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-[14px] tracking-[-0.01em] text-ink">{c.label}</span>
                {changed && !on && (
                  <button
                    type="button"
                    onClick={() => commit(list.map((x) => (x.id === c.id ? { ...x, keys: x.defaultKeys ?? [] } : x)), `${c.label} is back to ${(c.defaultKeys ?? []).join(" ") || "no shortcut"}.`)}
                    className={cx("h-8 rounded-[7px] px-2 text-[12.5px] font-medium text-mute transition-[background-color,color] duration-150 hover:bg-paper hover:text-ink", FOCUS)}
                  >
                    Reset
                  </button>
                )}
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={on ? `Recording a shortcut for ${c.label}. Press keys, Escape to cancel, Backspace to clear.` : `${c.label}: ${c.keys.length ? c.keys.join(" ") : "not set"}. Change shortcut`}
                  onClick={() => {
                    setClash(null);
                    setHint("");
                    if (on) stop();
                    else {
                      setHeld([]);
                      setRec(c.id);
                    }
                  }}
                  onKeyDown={(e) => onKey(e, c.id)}
                  onKeyUp={(e) => onKeyUp(e, c.id)}
                  onBlur={() => on && stop()}
                  className={cx(
                    "inline-flex h-9 min-w-[120px] items-center justify-end gap-1 rounded-[8px] px-2 transition-[box-shadow,background-color] duration-150",
                    on
                      ? "bg-paper shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]"
                      : "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] hover:bg-paper hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]",
                    FOCUS,
                  )}
                >
                  {on && !caps.length && (
                    <span className="flex items-center gap-1.5 pr-1 text-[12.5px] text-brand">
                      <span aria-hidden className="size-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
                      Press keys
                    </span>
                  )}
                  {!on && !caps.length && <span className="pr-1 text-[12.5px] text-mute">Not set</span>}
                  {caps.map((k, i) => (
                    <Kbd key={`${k}-${i}`} size="sm" pressed={on && isMod(k)} className="min-w-6 px-1.5">
                      <span style={on ? { animation: `aui096-cap .2s ${EASE} both` } : undefined}>{k}</span>
                    </Kbd>
                  ))}
                </button>
              </div>
              {clash?.id === c.id && (
                <div role="alertdialog" aria-label="Shortcut already in use" className="mb-1.5 mt-2 flex flex-wrap items-center gap-2 rounded-[10px] bg-paper p-3 text-[13px] text-ink-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" style={{ animation: `aui096-in .3s ${EASE} both` }}>
                  <span className="min-w-0 flex-1">
                    <span className="font-medium text-ink">{clash.keys.join(" ")}</span> already opens “{label(clash.with)}”.
                  </span>
                  <Button size="sm" variant="solid" autoFocus onClick={swap}>
                    Use it here
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setClash(null)}>
                    Keep as they were
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="min-h-[48px] border-t border-line px-5 py-3.5 text-[12px] text-mute sm:px-6" aria-live="polite">
        {hint || (
          <>
            <Kbd size="sm">Esc</Kbd> cancels · <Kbd size="sm">⌫</Kbd> clears
          </>
        )}
      </p>
    </section>
  );
}

export default ShortcutRecorder;
