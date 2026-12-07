"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui141-in { from { opacity: 0; transform: translateY(-4px) scale(.97) } }
@media (prefers-reduced-motion: reduce) { .aui141 * { animation: none !important; transition-duration: 0s !important } }`;

export interface ViewOption {
  value: string;
  label: string;
  /** Always shown; the checkbox is locked. */
  locked?: boolean;
}

export interface ViewState {
  sort: string;
  dir: "asc" | "desc";
  columns: string[];
}

export interface ViewOptionsMenuProps {
  sorts?: ViewOption[];
  columns?: ViewOption[];
  value?: ViewState;
  defaultValue?: ViewState;
  onChange?: (v: ViewState) => void;
  /** The view a reset goes back to. Defaults to `defaultValue`. */
  resetTo?: ViewState;
  /** Trigger text. */
  label?: string;
  align?: "start" | "end";
  className?: string;
}

const SORTS: ViewOption[] = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Date created" },
  { value: "name", label: "Name" },
  { value: "amount", label: "Amount" },
];
const COLUMNS: ViewOption[] = [
  { value: "name", label: "Name", locked: true },
  { value: "owner", label: "Owner" },
  { value: "status", label: "Status" },
  { value: "due", label: "Due date" },
  { value: "amount", label: "Amount" },
];
const START: ViewState = { sort: "updated", dir: "desc", columns: ["name", "owner", "status", "amount"] };

const Icon = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const SLIDERS = "M2.5 4.5h6M11.5 4.5h2M2.5 11.5h2M7.5 11.5h6M10 3v3M6 10v3";
const CHECK = "m3.5 8.5 3 3 6-7";
const UP = "M8 12.5v-9M4.5 7 8 3.5 11.5 7";
const DOWN = "M8 3.5v9M4.5 9 8 12.5 11.5 9";
const LOCK = "M4.5 7.5h7v5.5h-7zM6 7.5V5.5a2 2 0 0 1 4 0v2";

const same = (a: ViewState, b: ViewState) => a.sort === b.sort && a.dir === b.dir && a.columns.length === b.columns.length && a.columns.every((c) => b.columns.includes(c));

const ITEM =
  "flex h-9 w-full cursor-pointer select-none items-center gap-2.5 rounded-[8px] px-2 text-left text-[13px] tracking-[-0.005em] text-ink outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:bg-paper-2 aria-disabled:cursor-default aria-disabled:text-mute aria-disabled:hover:bg-transparent";

function Label({ children }: { children: ReactNode }) {
  return <p className="px-2 pb-1 pt-2 text-[12px] font-medium text-mute">{children}</p>;
}

/**
 * A table's "View" menu: sort with a direction toggle, and the columns to show. Checking items keeps the menu
 * open so you can change several at once. The trigger shows a dot and the word "Edited" once the view differs
 * from the default, and Reset puts it back.
 */
export function ViewOptionsMenu({ sorts = SORTS, columns = COLUMNS, value, defaultValue = START, onChange, resetTo, label = "View", align = "end", className }: ViewOptionsMenuProps) {
  const uid = useId();
  const [inner, setInner] = useState(defaultValue);
  const v = value ?? inner;
  const base = resetTo ?? defaultValue;
  const edited = !same(v, base);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  const set = (next: ViewState) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const items = () => Array.from(menu.current?.querySelectorAll<HTMLElement>("[data-mi]:not([aria-disabled=true])") ?? []);
  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector<HTMLElement>("[data-mi]")?.focus({ preventScroll: true });
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const close = () => {
    setOpen(false);
    btn.current?.focus({ preventScroll: true });
  };
  const onMenuKey = (e: KeyboardEvent) => {
    const list = items();
    const i = list.indexOf(document.activeElement as HTMLElement);
    let n = -1;
    if (e.key === "ArrowDown") n = (i + 1) % list.length;
    else if (e.key === "ArrowUp") n = (i - 1 + list.length) % list.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = list.length - 1;
    else if (e.key === "Tab") return setOpen(false);
    else if (e.key !== "Escape") return;
    e.preventDefault();
    if (e.key === "Escape") close();
    else list[n]?.focus();
  };
  const onTriggerKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const sortLabel = sorts.find((s) => s.value === v.sort)?.label ?? "";
  const toggleCol = (c: ViewOption) => {
    if (c.locked) return;
    set({ ...v, columns: v.columns.includes(c.value) ? v.columns.filter((x) => x !== c.value) : [...v.columns, c.value] });
  };

  return (
    <div ref={root} className={cx("aui141 relative inline-block", className)}>
      <style href="asta-dropdown-menu-aui-141" precedence="asta">{CSS}</style>
      <button
        ref={btn}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${uid}-m` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKey}
        className="inline-flex h-8 items-center gap-2 rounded-[8px] bg-paper px-2.5 text-[13px] font-medium tracking-[-0.01em] text-ink shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_4px_12px_-4px_color-mix(in_srgb,var(--color-ink)_9%,transparent)] outline-none transition-[background-color,transform,box-shadow] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))] focus-visible:ring-2 focus-visible:ring-brand/50 active:scale-[0.97] aria-expanded:bg-paper-2 aria-expanded:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]"
      >
        <Icon d={SLIDERS} className="h-4 w-4 text-mute" />
        {label}
        {edited && (
          <span className="-mr-1 inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
            Edited
          </span>
        )}
      </button>

      {open && (
        <div
          ref={menu}
          id={`${uid}-m`}
          role="menu"
          aria-label={`${label} options`}
          onKeyDown={onMenuKey}
          className={cx(
            "absolute top-full z-30 mt-2 w-[256px] max-w-[calc(100vw-40px)] rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_18px_40px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]",
            align === "end" ? "right-0" : "left-0",
          )}
          style={{ animation: "aui141-in .18s cubic-bezier(.16,1,.3,1) both", transformOrigin: align === "end" ? "top right" : "top left" }}
        >
          <div role="group" aria-labelledby={`${uid}-s`}>
            <div className="flex items-center justify-between pr-1">
              <span id={`${uid}-s`}>
                <Label>Sort by</Label>
              </span>
              <button
                type="button"
                data-mi
                role="menuitem"
                tabIndex={-1}
                onClick={() => set({ ...v, dir: v.dir === "asc" ? "desc" : "asc" })}
                aria-label={`Direction: ${v.dir === "asc" ? "ascending" : "descending"}. Switch`}
                className="mt-1 inline-flex h-6 items-center gap-1 rounded-[6px] bg-paper-2 px-1.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none transition-[background-color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <Icon d={v.dir === "asc" ? UP : DOWN} className="h-3.5 w-3.5" />
                {v.dir === "asc" ? "Ascending" : "Descending"}
              </button>
            </div>
            {sorts.map((s) => {
              const on = v.sort === s.value;
              return (
                <button key={s.value} type="button" data-mi role="menuitemradio" aria-checked={on} tabIndex={-1} onClick={() => set({ ...v, sort: s.value })} className={ITEM}>
                  <span aria-hidden className={cx("grid h-4 w-4 place-items-center rounded-full transition-[box-shadow] duration-200", on ? "shadow-[inset_0_0_0_4.5px_var(--color-brand)]" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]")} />
                  <span className="flex-1">{s.label}</span>
                  {on && <Icon d={v.dir === "asc" ? UP : DOWN} className="h-3.5 w-3.5 text-mute" />}
                </button>
              );
            })}
          </div>
          <div role="separator" className="mx-2 my-1.5 h-px bg-line" />
          <div role="group" aria-labelledby={`${uid}-c`}>
            <span id={`${uid}-c`}>
              <Label>Columns</Label>
            </span>
            {columns.map((c) => {
              const on = c.locked || v.columns.includes(c.value);
              return (
                <button
                  key={c.value}
                  type="button"
                  data-mi
                  role="menuitemcheckbox"
                  aria-checked={on}
                  aria-disabled={c.locked || undefined}
                  tabIndex={-1}
                  onClick={() => toggleCol(c)}
                  className={ITEM}
                >
                  <span aria-hidden className={cx("grid h-4 w-4 place-items-center rounded-[4px] transition-[background-color] duration-150", on ? "bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]", c.locked && "opacity-50")}>
                    {on && <Icon d={CHECK} className="h-3 w-3" />}
                  </span>
                  <span className="flex-1">{c.label}</span>
                  {c.locked && <Icon d={LOCK} className="h-3.5 w-3.5 text-mute" />}
                </button>
              );
            })}
          </div>
          <div role="separator" className="mx-2 my-1.5 h-px bg-line" />
          <div className="-mx-1.5 -mb-1.5 mt-1 flex items-center justify-between gap-2 rounded-b-[12px] bg-paper-2 px-3.5 py-1.5 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <span className="truncate text-[12px] tabular-nums text-mute">
              {sortLabel}, {v.columns.length} columns
            </span>
            <button
              type="button"
              data-mi
              role="menuitem"
              tabIndex={-1}
              aria-disabled={!edited || undefined}
              onClick={() => edited && set(base)}
              className="h-7 rounded-[6px] px-2 text-[12.5px] font-medium text-ink outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 aria-disabled:text-mute aria-disabled:hover:bg-transparent"
            >
              Reset view
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ViewOptionsMenu;
