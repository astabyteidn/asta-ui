"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";

export interface RailWorkspace {
  id: string;
  name: string;
  /** A logo node. Without one, the first letters of the name are shown. */
  logo?: ReactNode;
  /** Mentions waiting for you: a number shows a count, `true` shows a dot for unread activity. */
  unread?: number | boolean;
  /** Muted workspaces never show a count, only a dot. */
  muted?: boolean;
}

export interface WorkspaceRailProps {
  workspaces?: RailWorkspace[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Shows a "Create workspace" button at the end. */
  onCreate?: () => void;
  /** Names the rail for screen readers. */
  label?: string;
  className?: string;
}

const WORKSPACES: RailWorkspace[] = [
  { id: "astabyte", name: "Astabyte", unread: 3 },
  { id: "studio", name: "Studio Rani", unread: true },
  { id: "kopi", name: "Kopi Senja", unread: 12 },
  { id: "ops", name: "Ops Night Shift", muted: true, unread: true },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
const FILLS = ["bg-ink text-paper", "bg-brand text-on-brand", "bg-paper-2 text-ink", "bg-[color-mix(in_srgb,var(--color-brand)_14%,var(--color-paper))] text-brand"];
const fill = (n: string) => FILLS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % FILLS.length];

/**
 * aui-175 · A workspace rail, the narrow column of workspace tiles at the far left of a chat or ops app. Signature:
 * a bar that grows beside the current tile, counts for mentions and dots for quiet activity, a name tag on hover or
 * focus, and ↑ ↓ to move between workspaces.
 */
export function WorkspaceRail({ workspaces = WORKSPACES, value, defaultValue, onChange, onCreate, label = "Workspaces", className }: WorkspaceRailProps) {
  const [inner, setInner] = useState(defaultValue ?? workspaces[0]?.id);
  const current = value ?? inner;
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = refs.current.filter(Boolean).length;
    const to = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (to === null) return;
    e.preventDefault();
    refs.current[(to + n) % n]?.focus();
  };

  return (
    <nav aria-label={label} className={cx("flex h-full w-[72px] shrink-0 flex-col items-center gap-2 bg-paper-2 py-3", className)}>
      <ul className="flex flex-col items-center gap-2">
        {workspaces.map((w, i) => {
          const on = w.id === current;
          const count = typeof w.unread === "number" && !w.muted ? w.unread : 0;
          const dot = !count && !!w.unread;
          const sr = count ? `, ${count} mention${count > 1 ? "s" : ""}` : dot ? ", new activity" : "";
          return (
            <li key={w.id} className="group/ws relative flex w-[72px] justify-center">
              {/* The bar: a short nub for unread, full height for the current workspace, grows on hover. */}
              <span
                aria-hidden
                className={cx(
                  "absolute left-0 top-1/2 h-10 w-1 -translate-y-1/2 origin-left rounded-r-full bg-ink transition-[transform,opacity] duration-300",
                  on ? "scale-y-100 opacity-100" : dot || count ? "scale-y-[.2] opacity-100 group-hover/ws:scale-y-50" : "scale-y-50 opacity-0 group-hover/ws:opacity-100",
                )}
                style={{ transitionTimingFunction: EASE }}
              />
              <button
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                aria-current={on ? "page" : undefined}
                aria-label={`${w.name}${sr}`}
                onClick={() => pick(w.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={cx(
                  "peer relative grid size-11 place-items-center overflow-visible text-[14px] font-medium outline-none transition-[border-radius,transform,box-shadow] duration-200 active:scale-[.95]",
                  w.logo ? "bg-paper text-ink" : fill(w.name),
                  on ? "rounded-[12px] shadow-[0_0_0_2px_var(--color-paper-2),0_0_0_3.5px_var(--color-ink)]" : "rounded-[14px] hover:rounded-[12px]",
                  "focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-2",
                )}
                style={{ transitionTimingFunction: EASE }}
              >
                {w.logo ?? <span aria-hidden>{initials(w.name)}</span>}
                {count > 0 && (
                  <span aria-hidden className="absolute -bottom-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-medium tabular-nums text-on-brand ring-[3px] ring-paper-2">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
                {dot && <span aria-hidden className={cx("absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-[3px] ring-paper-2", w.muted ? "bg-mute" : "bg-ink")} />}
              </button>
              {/* Name tag. Hidden from screen readers, the button label already says it. */}
              <span
                aria-hidden
                className="pointer-events-none absolute left-[64px] top-1/2 z-20 -translate-y-1/2 translate-x-[-4px] whitespace-nowrap rounded-[8px] bg-ink px-2.5 py-1.5 text-[12.5px] font-medium text-paper opacity-0 shadow-[0_8px_20px_-8px_rgb(0_0_0/0.4)] transition-[opacity,transform] duration-150 group-hover/ws:translate-x-0 group-hover/ws:opacity-100 peer-focus-visible:translate-x-0 peer-focus-visible:opacity-100"
                style={{ transitionTimingFunction: EASE }}
              >
                {w.name}
                {w.muted && <span className="ml-1.5 text-paper/70">· Muted</span>}
              </span>
            </li>
          );
        })}
      </ul>
      {onCreate && (
        <>
          <span aria-hidden className="my-1 h-px w-8 bg-line" />
          <button
            type="button"
            onClick={onCreate}
            aria-label="Create workspace"
            title="Create workspace"
            className="grid size-11 place-items-center rounded-[14px] bg-paper text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] outline-none transition-[border-radius,background-color,color,transform] duration-200 hover:rounded-[12px] hover:bg-ink hover:text-paper active:scale-[.95] focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-2"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
              <path d="M8 3.5v9M3.5 8h9" />
            </svg>
          </button>
        </>
      )}
    </nav>
  );
}

export default WorkspaceRail;
