"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui202-fade { from { opacity: 0 } }
@keyframes aui202-pop { from { opacity: 0; transform: translateY(-8px) scale(.97) } }
@keyframes aui202-fwd { from { opacity: 0; transform: translateX(12px) } }
@keyframes aui202-back { from { opacity: 0; transform: translateX(-12px) } }
@media (prefers-reduced-motion: reduce) { .aui202, .aui202 * { animation: none !important } }`;

export interface NestedCommand {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Muted text on the right, e.g. a shortcut or the current value. */
  hint?: string;
  /** Opens a page of more commands instead of running. */
  children?: NestedCommand[];
  /** Placeholder for the child page, e.g. "Pick a theme". */
  childPlaceholder?: string;
  run?: () => void;
  /** Leave the palette open after running, e.g. for toggles. */
  keepOpen?: boolean;
  /** Extra words that should match. */
  keywords?: string;
}

export interface NestedPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: NestedCommand[];
  placeholder?: string;
  /** Position inside the nearest positioned parent instead of the viewport. For previews. */
  contained?: boolean;
  className?: string;
}

type Row = { cmd: NestedCommand; path: string[] };

const KBD = "grid h-[18px] min-w-[18px] place-items-center rounded-[4px] bg-paper px-1 font-sans text-[10.5px] text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

/** Every command under `list`, with the labels of the pages it sits in. Used to search all pages from the top. */
function flatten(list: NestedCommand[], path: string[] = []): Row[] {
  return list.flatMap((c) => [{ cmd: c, path }, ...(c.children ? flatten(c.children, [...path, c.label]) : [])]);
}

const Chevron = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

/**
 * A command palette with pages. Commands that hold more commands open them in place, with a breadcrumb at the top,
 * so "Change theme" leads to Light, Dark and System. Searching from the top also finds commands inside pages and
 * shows where they live. Backspace on an empty field or Escape goes back one page; Escape on the top page closes.
 */
export function NestedPalette({ open, onOpenChange, commands, placeholder = "What do you need?", contained, className }: NestedPaletteProps) {
  const uid = useId();
  const [stack, setStack] = useState<NestedCommand[]>([]);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  // Start fresh each time it opens. Done during render, not in an effect.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setStack([]);
      setQ("");
      setActive(0);
    }
  }

  useEffect(() => {
    if (!open) return;
    returnTo.current = document.activeElement as HTMLElement;
    input.current?.focus({ preventScroll: true });
    const prev = document.body.style.overflow;
    if (!contained) document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
      returnTo.current?.focus({ preventScroll: true });
    };
  }, [open, contained]);

  // Keep the active row in view. Runs once per change, never per frame.
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [active, stack.length]);

  if (!open) return null;

  const page = stack.length ? stack[stack.length - 1].children ?? [] : commands;
  const needle = q.trim().toLowerCase();
  const rows: Row[] = !needle
    ? page.map((cmd) => ({ cmd, path: [] }))
    : (stack.length ? page.map((cmd) => ({ cmd, path: [] as string[] })) : flatten(commands)).filter(({ cmd, path }) =>
        `${cmd.label} ${cmd.keywords ?? ""} ${path.join(" ")}`.toLowerCase().includes(needle),
      );
  const cur = Math.min(active, Math.max(0, rows.length - 1));

  const close = () => onOpenChange(false);
  const back = () => {
    setDir("back");
    setStack((s) => s.slice(0, -1));
    setQ("");
    setActive(0);
  };
  const choose = (row: Row) => {
    const c = row.cmd;
    if (c.children) {
      setDir("fwd");
      // From a search at the top, rebuild the trail so Back works as expected.
      const trail = row.path.reduce<NestedCommand[]>((acc, label) => {
        const from = acc.length ? acc[acc.length - 1].children ?? [] : commands;
        const hit = from.find((x) => x.label === label);
        return hit ? [...acc, hit] : acc;
      }, stack.length ? [...stack] : []);
      setStack([...trail, c]);
      setQ("");
      setActive(0);
      return;
    }
    c.run?.();
    if (!c.keepOpen) close();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") setActive(rows.length ? (cur + 1) % rows.length : 0);
    else if (e.key === "ArrowUp") setActive(rows.length ? (cur - 1 + rows.length) % rows.length : 0);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(rows.length - 1);
    else if (e.key === "Enter") {
      if (rows[cur]) choose(rows[cur]);
    }
    else if (e.key === "Escape") {
      if (q) setQ("");
      else if (stack.length) back();
      else close();
    } else if (e.key === "Backspace" && !q && stack.length) back();
    // Only the field takes focus; the rows are reached with arrows. Keep Tab inside.
    else if (e.key === "Tab") {
      /* trapped */
    } else return;
    e.preventDefault();
  };

  const optId = (i: number) => `${uid}-o${i}`;
  const placeholderNow = stack.length ? stack[stack.length - 1].childPlaceholder ?? `Search ${stack[stack.length - 1].label.toLowerCase()}` : placeholder;

  return (
    <div className={cx("aui202 z-50", contained ? "absolute inset-0" : "fixed inset-0")}>
      <style href="asta-command-palette-aui-202" precedence="asta">{CSS}</style>
      <div aria-hidden onClick={close} className="absolute inset-0 bg-ink/20" style={{ animation: "aui202-fade .2s cubic-bezier(.16,1,.3,1) both" }} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className={cx(
          "relative mx-auto mt-[12vh] w-[calc(100%-32px)] max-w-[540px] overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_28px_64px_-20px_color-mix(in_srgb,var(--color-ink)_36%,transparent)]",
          contained && "mt-10",
          className,
        )}
        style={{ animation: "aui202-pop .22s cubic-bezier(.16,1,.3,1) both" }}
      >
        <div className="flex flex-wrap items-center gap-0.5 px-3 pt-3" aria-label="Location">
          <button type="button" tabIndex={-1} onClick={() => {
              if (!stack.length) return;
              setDir("back");
              setStack([]);
              setQ("");
            }} className={cx("inline-flex h-6 items-center rounded-[6px] px-1.5 text-[12px] font-medium transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink", stack.length ? "text-mute" : "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}>
            Home
          </button>
          {stack.map((s, i) => (
            <span key={s.id} className="inline-flex items-center gap-1">
              <Chevron />
              <button
                type="button"
                tabIndex={-1}
                onClick={() => {
                  setDir("back");
                  setStack(stack.slice(0, i + 1));
                  setQ("");
                }}
                className={cx("h-6 rounded-[6px] px-1.5 text-[12px] font-medium transition-[background-color,color] duration-150 hover:bg-paper-2", i === stack.length - 1 ? "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" : "text-mute hover:text-ink")}
              >
                {s.label}
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2.5 border-b border-line px-4 pb-2.5 pt-1.5">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="10.75" cy="10.75" r="6.75" />
            <path d="m15.75 15.75 4.75 4.75" />
          </svg>
          <input
            ref={input}
            type="text"
            name="command"
            autoComplete="off"
            spellCheck={false}
            role="combobox"
            aria-expanded
            aria-controls={`${uid}-lb`}
            aria-autocomplete="list"
            aria-activedescendant={rows[cur] ? optId(cur) : undefined}
            aria-label={placeholderNow}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKey}
            placeholder={placeholderNow}
            className="h-10 min-w-0 flex-1 bg-transparent text-[16px] tracking-[-0.01em] text-ink outline-none placeholder:text-mute sm:text-[15px]"
          />
        </div>
        <div
          key={stack.map((s) => s.id).join("/")}
          ref={list}
          id={`${uid}-lb`}
          role="listbox"
          aria-label={stack.length ? stack[stack.length - 1].label : "Commands"}
          className="max-h-[min(340px,50vh)] overflow-y-auto overscroll-contain p-1.5"
          style={{ animation: `aui202-${dir} .22s cubic-bezier(.16,1,.3,1) both` }}
        >
          {rows.length === 0 && <p className="text-pretty px-3 py-10 text-center text-[13px] text-mute">No command matches “{q.trim()}”. Try a shorter word.</p>}
          {rows.map((row, i) => (
            <div
              key={`${row.path.join("/")}/${row.cmd.id}`}
              id={optId(i)}
              role="option"
              aria-selected={i === cur}
              onPointerDown={(e) => e.preventDefault()}
              onPointerMove={() => setActive(i)}
              onClick={() => choose(row)}
              className={cx("flex h-11 cursor-pointer items-center gap-3 rounded-[9px] px-2 text-[13.5px] text-ink transition-[background-color] duration-150", i === cur && "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]")}
            >
              {row.cmd.icon && <span className={cx("grid h-7 w-7 shrink-0 place-items-center rounded-[7px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,color] duration-150 [&_svg]:h-4 [&_svg]:w-4", i === cur ? "bg-paper text-ink" : "bg-paper-2 text-mute")}>{row.cmd.icon}</span>}
              <span className="min-w-0 flex-1 truncate">
                {row.path.length > 0 && <span className="text-mute">{row.path.join(" › ")} › </span>}
                {row.cmd.label}
              </span>
              {row.cmd.hint && <span className="max-w-[45%] shrink-0 truncate text-[12px] tabular-nums text-mute">{row.cmd.hint}</span>}
              {row.cmd.children && <Chevron />}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4 border-t border-line bg-paper-2/60 px-4 py-2 text-[11.5px] text-mute">
          <span className="inline-flex items-center gap-1.5"><kbd className={KBD}>↵</kbd>{rows[cur]?.cmd.children ? "Open" : "Run"}</span>
          <span className="inline-flex items-center gap-1.5"><kbd className={KBD}>{stack.length ? "⌫" : "Esc"}</kbd>{stack.length ? "Back" : "Close"}</span>
          <span className="ml-auto inline-flex items-center gap-1.5 max-sm:hidden"><kbd className={KBD}>↑↓</kbd>Move</span>
        </div>
      </div>
    </div>
  );
}

export default NestedPalette;
