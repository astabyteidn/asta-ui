"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface BulkFolder {
  id: string;
  label: string;
}
export interface BulkLabel {
  id: string;
  label: string;
  /** On for all selected rows, some of them, or none. */
  state: "all" | "some" | "none";
}
export interface BulkAction {
  id: string;
  label: string;
  shortcut?: string;
  disabled?: boolean;
}

export interface BulkActionMenubarProps {
  /** How many rows are selected. */
  count: number;
  /** "file" becomes "3 files selected". */
  noun?: [string, string];
  folders?: BulkFolder[];
  /** The folder the rows are in now. It shows as current and can't be picked. */
  currentFolder?: string;
  labels?: BulkLabel[];
  actions?: BulkAction[];
  onMove?: (folderId: string) => void;
  /** Called with true to add the label to every selected row, false to remove it. */
  onLabel?: (labelId: string, on: boolean) => void;
  onAction?: (actionId: string) => void;
  onClear?: () => void;
  className?: string;
}

type Item = { id: string; label: string; kind: "radio" | "check" | "item"; checked?: boolean | "mixed"; disabled?: boolean; shortcut?: string; run: () => void };

const CSS = `
@keyframes aui184-bar { from { opacity: 0; transform: translateY(12px) scale(.97) } to { opacity: 1; transform: none } }
@keyframes aui184-menu { from { opacity: 0; transform: translateY(6px) scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui184, .aui184 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

const FOLDERS: BulkFolder[] = [
  { id: "inbox", label: "Inbox" },
  { id: "clients", label: "Clients" },
  { id: "archive", label: "Archive" },
];
const LABELS: BulkLabel[] = [
  { id: "review", label: "Needs review", state: "some" },
  { id: "final", label: "Final", state: "none" },
];
const ACTIONS: BulkAction[] = [
  { id: "duplicate", label: "Duplicate", shortcut: "⌘D" },
  { id: "export", label: "Export as CSV" },
  { id: "delete", label: "Delete", shortcut: "⌫" },
];

const Tick = ({ v }: { v?: boolean | "mixed" }) => (
  <span className="grid h-4 w-4 shrink-0 place-items-center" aria-hidden>
    {v === "mixed" ? (
      <span className="h-[1.5px] w-2.5 rounded-full bg-current" />
    ) : v ? (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4 12 5.5 5.5L20 7" />
      </svg>
    ) : null}
  </span>
);

/**
 * aui-184 · A floating bar for what to do with selected rows. It is a menu bar: Move to (one choice), Label
 * (checkboxes that can be mixed across rows) and More, with arrow keys across and down, plus the count and a
 * clear button. Menus open upward, since the bar sits at the bottom of the view.
 */
export function BulkActionMenubar({
  count,
  noun = ["file", "files"],
  folders = FOLDERS,
  currentFolder = "inbox",
  labels = LABELS,
  actions = ACTIONS,
  onMove,
  onLabel,
  onAction,
  onClear,
  className,
}: BulkActionMenubarProps) {
  const uid = useId();
  const [open, setOpen] = useState<number | null>(null);
  const [focus, setFocus] = useState(0);
  const [hi, setHi] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const tops = useRef<(HTMLButtonElement | null)[]>([]);
  const items = useRef<(HTMLButtonElement | null)[]>([]);

  const menus: { label: string; items: Item[] }[] = [
    { label: "Move to", items: folders.map((f) => ({ id: f.id, label: f.label, kind: "radio", checked: f.id === currentFolder, disabled: f.id === currentFolder, run: () => onMove?.(f.id) })) },
    { label: "Label", items: labels.map((l) => ({ id: l.id, label: l.label, kind: "check", checked: l.state === "all" ? true : l.state === "some" ? "mixed" : false, run: () => onLabel?.(l.id, l.state !== "all") })) },
    { label: "More", items: actions.map((a) => ({ id: a.id, label: a.label, kind: "item", disabled: a.disabled, shortcut: a.shortcut, run: () => onAction?.(a.id) })) },
  ];

  useEffect(() => {
    if (open !== null && hi >= 0) items.current[hi]?.focus();
  }, [open, hi]);

  useEffect(() => {
    if (open === null) return;
    const down = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const next = (m: number, from: number, dir: 1 | -1) => {
    const list = menus[m].items;
    for (let k = 1; k <= list.length; k++) {
      const j = (from + dir * k + list.length * 2) % list.length;
      if (!list[j].disabled) return j;
    }
    return -1;
  };
  const show = (m: number | null, highlight = -1) => {
    setOpen(m);
    setHi(highlight);
    if (m !== null) setFocus(m);
  };
  const close = () => {
    const m = open;
    show(null);
    if (m !== null) tops.current[m]?.focus();
  };

  const topKey = (e: KeyboardEvent, m: number) => {
    const n = menus.length;
    const go = (j: number) => {
      e.preventDefault();
      setFocus(j);
      tops.current[j]?.focus();
      if (open !== null) show(j, next(j, -1, 1));
    };
    if (e.key === "ArrowRight") go((m + 1) % n);
    else if (e.key === "ArrowLeft") go((m - 1 + n) % n);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(n - 1);
    else if (e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      // The menu opens upward, so Up lands on the item nearest the bar.
      e.preventDefault();
      show(m, e.key === "ArrowUp" ? next(m, 0, -1) : next(m, -1, 1));
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      show(m, next(m, -1, 1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (open !== null) close();
      else onClear?.();
    }
  };

  const itemKey = (e: KeyboardEvent, m: number) => {
    const n = menus.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setHi(next(m, hi, e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setHi(e.key === "Home" ? next(m, -1, 1) : next(m, 0, -1));
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const j = (m + (e.key === "ArrowRight" ? 1 : -1) + n) % n;
      show(j, next(j, -1, 1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") show(null);
  };

  const pick = (it: Item) => {
    if (it.disabled) return;
    it.run();
    close();
  };

  return (
    <div
      ref={root}
      className={cx(
        "aui184 relative flex w-fit max-w-full items-center gap-1 rounded-[12px] bg-ink bg-[image:linear-gradient(rgb(255_255_255/0.08),transparent)] p-1.5 pl-3 text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12),inset_0_0_0_1px_rgb(255_255_255/0.06),0_2px_4px_rgb(0_0_0/0.12),0_20px_40px_-14px_rgb(0_0_0/0.5)]",
        className,
      )}
      style={{ animation: `aui184-bar .35s ${EASE} both` }}
    >
      <style href="asta-menubar-aui-184" precedence="asta">
        {CSS}
      </style>
      <p className="mr-1.5 whitespace-nowrap text-[13px] tabular-nums" aria-live="polite">
        <span key={count} className="inline-block font-medium" style={{ animation: `aui184-menu .3s ${EASE} both` }}>
          {count}
        </span>{" "}
        <span className="text-paper/70">
          <span className="max-sm:sr-only">{count === 1 ? noun[0] : noun[1]} selected</span>
        </span>
      </p>
      <span className="mx-0.5 h-5 w-px bg-paper/15" aria-hidden />
      <div role="menubar" aria-label="Bulk actions" className="flex items-center gap-0.5">
        {menus.map((menu, m) => (
          <div key={menu.label}>
            <button
              ref={(el) => {
                tops.current[m] = el;
              }}
              id={`${uid}-t${m}`}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={open === m}
              aria-controls={open === m ? `${uid}-m${m}` : undefined}
              tabIndex={focus === m ? 0 : -1}
              onClick={() => (open === m ? show(null) : show(m))}
              onMouseEnter={() => open !== null && open !== m && show(m)}
              onKeyDown={(e) => topKey(e, m)}
              onFocus={() => setFocus(m)}
              className={cx(
                "inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-[8px] px-2 text-[13px] sm:px-2.5 font-medium outline-none transition-[background-color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand",
                open === m ? "bg-paper/15 shadow-[inset_0_1px_0_rgb(255_255_255/0.1)]" : "hover:bg-paper/10",
              )}
            >
              {menu.label}
              <svg viewBox="0 0 24 24" className={cx("h-3 w-3 opacity-70 transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)]", open !== m && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden>
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            {open === m && (
              // Placed against the whole bar, so a menu never runs off a narrow screen.
              <div className={cx("absolute bottom-[calc(100%+10px)] z-30", m === 0 ? "left-0" : m === menus.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2")}>
              <div
                id={`${uid}-m${m}`}
                role="menu"
                aria-labelledby={`${uid}-t${m}`}
                className={cx(
                  "min-w-[212px] rounded-[12px] bg-paper p-1.5 text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_20px_40px_-14px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]",
                  m === 0 ? "origin-bottom-left" : m === menus.length - 1 ? "origin-bottom-right" : "origin-bottom",
                )}
                style={{ animation: `aui184-menu .2s ${EASE} both` }}
              >
                {menu.label === "Label" && <p className="px-2.5 pb-1.5 pt-1 text-[12px] text-mute">
                    Applies to all <span className="tabular-nums">{count}</span> selected
                  </p>}
                {menu.items.map((it, k) => (
                  <button
                    key={it.id}
                    ref={(el) => {
                      items.current[k] = el;
                    }}
                    type="button"
                    role={it.kind === "radio" ? "menuitemradio" : it.kind === "check" ? "menuitemcheckbox" : "menuitem"}
                    aria-checked={it.kind === "item" ? undefined : it.checked === "mixed" ? "mixed" : !!it.checked}
                    aria-disabled={it.disabled || undefined}
                    tabIndex={-1}
                    onClick={() => pick(it)}
                    onMouseEnter={() => !it.disabled && setHi(k)}
                    onKeyDown={(e) => itemKey(e, m)}
                    className={cx(
                      "flex h-9 w-full items-center gap-2.5 rounded-[7px] px-2.5 text-left text-[13.5px] outline-none transition-[background-color] duration-100",
                      it.disabled ? "cursor-default text-mute" : "text-ink focus:bg-paper-2",
                      it.id === "delete" && !it.disabled && "font-medium",
                    )}
                  >
                    {it.kind !== "item" && (
                      <span className={cx(it.checked && !it.disabled ? "text-brand" : "text-mute")}>
                        <Tick v={it.checked} />
                      </span>
                    )}
                    <span className="flex-1">{it.label}</span>
                    {it.kind === "radio" && it.disabled && <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11px] font-medium text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Current</span>}
                    {it.kind === "check" && it.checked === "mixed" && <span className="text-[11.5px] text-mute">Some</span>}
                    {it.shortcut && <kbd className="grid h-5 min-w-5 place-items-center rounded-[5px] bg-paper-2 px-1 font-sans text-[11px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{it.shortcut}</kbd>}
                  </button>
                ))}
              </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="ml-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[8px] text-paper/70 outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper/10 hover:text-paper focus-visible:ring-2 focus-visible:ring-brand active:scale-[0.94]"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <path d="m5 5 14 14" />
            <path d="M19 5 5 19" />
          </svg>
        </button>
      )}
    </div>
  );
}

export default BulkActionMenubar;
