"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui132-rise { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
.aui132-rise { animation: aui132-rise .5s ${EASE} backwards }
@media (prefers-reduced-motion: reduce) { .aui132-rise { animation: none } .aui132 * { transition: none !important } }
`;

export type TurnRole = "system" | "user" | "assistant" | "tool";

export interface ContextTurn {
  id: string;
  role: TurnRole;
  /** What it was, e.g. "read_file pricing.csv" or the first words of a message. */
  label: string;
  tokens: number;
  /** Pinned turns can't be dropped (the system prompt, the task). */
  pinned?: boolean;
}

export interface ContextTurnsProps {
  turns?: ContextTurn[];
  /** The model's context window. */
  max?: number;
  /** Called when a turn is dropped from context, after it fades out. */
  onDrop?: (id: string) => void;
  /** Start sorted by size instead of order. */
  defaultSort?: "order" | "size";
  title?: string;
  className?: string;
}

const ROLE: Record<TurnRole, { word: string; fill: string }> = {
  system: { word: "System", fill: "bg-ink" },
  user: { word: "You", fill: "bg-ink-2" },
  assistant: { word: "Reply", fill: "bg-brand" },
  tool: { word: "Tool", fill: "bg-[repeating-linear-gradient(135deg,var(--color-mute)_0_2px,color-mix(in_srgb,var(--color-mute)_45%,transparent)_2px_4px)]" },
};

const short = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}k` : String(n));

const TURNS: ContextTurn[] = [
  { id: "sys", role: "system", label: "Workspace instructions", tokens: 3_200, pinned: true },
  { id: "u1", role: "user", label: "Why did churn go up in October?", tokens: 420, pinned: true },
  { id: "t1", role: "tool", label: "query_db churn_by_month", tokens: 6_800 },
  { id: "a1", role: "assistant", label: "Churn rose 0.6 points, mostly on the Starter plan…", tokens: 1_900 },
  { id: "u2", role: "user", label: "Read the pricing sheet and compare", tokens: 260 },
  { id: "t2", role: "tool", label: "read_file pricing-2026.csv", tokens: 38_400 },
  { id: "t3", role: "tool", label: "search_docs “downgrade”", tokens: 12_600 },
  { id: "a2", role: "assistant", label: "Starter lost the export feature in September…", tokens: 2_700 },
];

/**
 * Where a conversation's context goes, turn by turn. One bar split into every message and tool result, and a list
 * you can sort by size to find the heavy ones and drop them. Hovering a row lights its slice of the bar. Roles
 * are told apart by a word and by fill pattern, not only by colour.
 */
export function ContextTurns({ turns = TURNS, max = 200_000, onDrop, defaultSort = "size", title = "Context by turn", className }: ContextTurnsProps) {
  const id = useId();
  const [sort, setSort] = useState(defaultSort);
  const [hover, setHover] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const live = turns.filter((t) => !leaving.includes(t.id));
  const used = live.reduce((s, t) => s + t.tokens, 0);
  const pct = Math.min(100, (used / max) * 100);
  const rows = sort === "size" ? [...turns].sort((a, b) => b.tokens - a.tokens) : turns;

  const drop = (tid: string) => {
    setLeaving((l) => [...l, tid]);
    timers.current.push(
      setTimeout(() => {
        onDrop?.(tid);
        setLeaving((l) => l.filter((x) => x !== tid));
      }, 260),
    );
  };

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={cx(
        "aui132 w-full max-w-[560px] rounded-[14px] bg-paper p-5 sm:p-6",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-aui132" precedence="asta">
        {CSS}
      </style>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 id={`${id}-t`} className="text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h3>
          <p className="mt-0.5 text-[13px] tabular-nums text-mute" aria-live="polite">
            <span className="font-medium text-ink">{short(used)}</span> of {short(max)} tokens · {pct.toFixed(0)}% used
          </p>
        </div>
        <div role="radiogroup" aria-label="Sort turns" className="inline-flex gap-0.5 rounded-[9px] bg-paper-2 p-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          {(["size", "order"] as const).map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={sort === s}
              onClick={() => setSort(s)}
              className={cx(
                "h-7 rounded-[6px] px-2.5 text-[12px] font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
                sort === s ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:text-ink",
              )}
            >
              {s === "size" ? "Largest first" : "In order"}
            </button>
          ))}
        </div>
      </div>

      {/* One slice per turn, in order, scaled to the whole window. */}
      <div aria-hidden className="mt-5 flex h-3 w-full gap-px overflow-hidden rounded-full bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {turns.map((t) => (
          <span
            key={t.id}
            className={cx("h-full shrink-0 transition-opacity duration-300", ROLE[t.role].fill)}
            style={{ width: `${(t.tokens / max) * 100}%`, minWidth: 2, opacity: leaving.includes(t.id) ? 0 : hover && hover !== t.id ? 0.25 : 1, transitionTimingFunction: EASE }}
          />
        ))}
      </div>
      <ul aria-label="Legend" className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-mute">
        {(Object.keys(ROLE) as TurnRole[]).map((r) => (
          <li key={r} className="flex items-center gap-1.5">
            <span aria-hidden className={cx("h-2 w-2 rounded-[2px]", ROLE[r].fill)} />
            {ROLE[r].word}
          </li>
        ))}
      </ul>

      {turns.length === 0 ? (
        <p className="mt-4 rounded-[10px] bg-paper-2 p-4 text-center text-[13px] text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">Nothing in context yet. Start the conversation.</p>
      ) : (
        <ul className="mt-4 -mx-2 max-h-[280px] overflow-y-auto overscroll-contain">
          {rows.map((t, i) => {
            const share = (t.tokens / Math.max(1, used)) * 100;
            const gone = leaving.includes(t.id);
            return (
              <li
                key={t.id}
                onPointerEnter={() => setHover(t.id)}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(t.id)}
                onBlur={() => setHover(null)}
                className={cx("aui132-rise group/row relative flex min-h-12 items-center gap-3 rounded-[10px] px-2 py-1.5 transition-[opacity,transform] duration-300", gone && "translate-x-2 opacity-0")}
                style={{ animationDelay: `${i * 30}ms`, transitionTimingFunction: EASE }}
              >
                <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[10px] bg-paper-2 opacity-0 transition-opacity duration-200 group-hover/row:opacity-70" />
                <span aria-hidden className={cx("relative h-6 w-1 shrink-0 rounded-full", ROLE[t.role].fill)} />
                <span className="relative min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] tracking-[-0.005em] text-ink">{t.label}</span>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-mute">
                    {ROLE[t.role].word}
                    {t.pinned && (
                      <span className="inline-flex items-center gap-1 rounded-[5px] bg-paper-2 px-1 text-[10.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                        <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M8 10.5V14M5 2.5h6l-1 4 2 2.5H4L6 6.5Z" />
                        </svg>
                        Pinned
                      </span>
                    )}
                  </span>
                </span>
                <span className="relative text-right tabular-nums">
                  <span className="block whitespace-nowrap text-[13px] font-medium text-ink">{short(t.tokens)}</span>
                  <span className="block text-[11.5px] text-mute">{share.toFixed(share < 1 ? 1 : 0)}%</span>
                </span>
                {t.pinned ? (
                  <span className="relative w-[60px] text-center text-[11.5px] text-mute">Kept</span>
                ) : (
                  <Button variant="outline" size="xs" onClick={() => drop(t.id)} disabled={gone} aria-label={`Drop ${t.label} from context, ${short(t.tokens)} tokens`} className="w-[60px]">
                    Drop
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default ContextTurns;
