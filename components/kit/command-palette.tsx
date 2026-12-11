"use client";

import { Dialog as D } from "radix-ui";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface Command {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  /** Muted text on the right, e.g. a role or when it was last open. */
  hint?: string;
  /** Shortcut shown as key chips on the right, e.g. "⌘N" or "G D". */
  shortcut?: string;
  /** Extra words that match as a plain substring, e.g. synonyms or a description. */
  keywords?: string;
  onSelect?: () => void;
}

/**
 * Fuzzy match: every query letter must appear in order. Returns the matched indexes (for highlighting)
 * and a score that prefers consecutive letters and word starts, or null when it doesn't match.
 */
export function fuzzy(text: string, query: string): { score: number; hits: number[] } | null {
  const t = text.toLowerCase();
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return { score: 0, hits: [] };
  const hits: number[] = [];
  let score = 0;
  let from = 0;
  for (const ch of q) {
    const at = t.indexOf(ch, from);
    if (at < 0) return null;
    if (hits.length && at === hits[hits.length - 1] + 1) score += 3;
    if (at === 0 || t[at - 1] === " ") score += 2;
    score -= (at - from) * 0.1;
    hits.push(at);
    from = at + 1;
  }
  return { score, hits };
}

function Highlight({ text, hits }: { text: string; hits: number[] }) {
  if (!hits.length) return <>{text}</>;
  const set = new Set(hits);
  return (
    <>
      {[...text].map((c, i) =>
        set.has(i) ? (
          <mark key={i} className="bg-transparent font-medium text-brand">
            {c}
          </mark>
        ) : (
          <span key={i}>{c}</span>
        ),
      )}
    </>
  );
}

/** "⌘⇧C", "G D" or "Ctrl+K" as one chip per key. */
const Keys = ({ keys }: { keys: string }) => (
  <kbd aria-label={keys} className="flex shrink-0 gap-1 font-sans text-[11.5px] leading-5 text-mute">
    {(keys.match(/[A-Za-z0-9]+|[^\sA-Za-z0-9+]/g) ?? [keys]).map((k, i) => (
      <span key={i} aria-hidden className="min-w-5 rounded-[5px] bg-ink/6 px-1 text-center shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
        {k}
      </span>
    ))}
  </kbd>
);

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commands: Command[];
  /** Order of groups; groups not listed follow in the order they appear. */
  groups?: string[];
  placeholder?: string;
  /** `contained` positions it inside the nearest relative parent instead of over the whole page. */
  contained?: boolean;
  className?: string;
}

/**
 * A command palette: grouped results, fuzzy filtering with matched letters highlighted, arrow keys and Enter.
 * The modal part is Radix Dialog: focus is trapped, Escape or a click outside closes it, the page behind is
 * hidden from screen readers and stops scrolling, and focus returns to whatever opened it.
 */
export function CommandPalette({ open, onOpenChange, commands, groups, placeholder = "Type a command or search…", contained = false, className }: CommandPaletteProps) {
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLElement | null>(null);
  const listId = useId();

  // Filtered, scored and grouped. Without a query, keep the given order.
  const sections = useMemo(() => {
    const scored = commands
      .map((c) => {
        const m = fuzzy(c.label, q) ?? (c.keywords && q.trim() && c.keywords.toLowerCase().includes(q.trim().toLowerCase()) ? { score: -5, hits: [] } : null);
        return m && { c, ...m };
      })
      .filter((x): x is { c: Command; score: number; hits: number[] } => !!x);
    if (q) scored.sort((a, b) => b.score - a.score);
    const order = [...(groups ?? []), ...commands.map((c) => c.group)].filter((g, i, a) => a.indexOf(g) === i);
    return order.map((g) => ({ group: g, items: scored.filter((s) => s.c.group === g) })).filter((s) => s.items.length);
  }, [commands, groups, q]);
  const flat = sections.flatMap((s) => s.items);
  const active = Math.min(at, Math.max(0, flat.length - 1));

  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const close = () => onOpenChange(false);
  const run = (c?: Command) => {
    if (!c) return;
    c.onSelect?.();
    close();
  };

  let n = -1;
  const pos = contained ? "absolute" : "fixed";
  const overlay = (
    <D.Overlay
      className={cx(
        pos,
        "inset-0 z-50 bg-black/40 will-change-[opacity]",
        "data-[state=open]:animate-[kit-cmd-fade_.12s_ease-out_both] data-[state=closed]:animate-[kit-cmd-fade-out_.1s_ease-out_both] motion-reduce:!animate-none",
        contained && "rounded-[inherit]",
      )}
    />
  );
  const content = (
    <D.Content
      aria-describedby={undefined}
      onOpenAutoFocus={(e) => {
        // Focus hasn't moved yet: remember the opener, start fresh, focus the search box.
        e.preventDefault();
        back.current = document.activeElement as HTMLElement | null;
        setQ("");
        setAt(0);
        input.current?.focus();
      }}
      onCloseAutoFocus={(e) => {
        e.preventDefault();
        back.current?.focus?.({ preventScroll: true });
      }}
      className={cx(
        pos,
        "left-1/2 top-[10%] z-50 flex will-change-[opacity] max-h-[min(440px,calc(100%-2rem))] w-[calc(100%-1.5rem)] max-w-[560px] -translate-x-1/2 flex-col overflow-hidden rounded-2xl bg-paper outline-none",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_32px_64px_-24px_rgb(0_0_0/0.55),0_4px_10px_-6px_rgb(0_0_0/0.15)]",
        // Opened from the keyboard many times a day, so it appears at once: a 120ms fade, no movement.
        "data-[state=open]:animate-[kit-cmd-fade_.12s_ease-out_both] data-[state=closed]:animate-[kit-cmd-fade-out_.1s_ease-out_both] motion-reduce:!animate-none",
        className,
      )}
      onKeyDown={(e) => {
        if (e.key === "ArrowDown") setAt((active + 1) % Math.max(1, flat.length));
        else if (e.key === "ArrowUp") setAt((active - 1 + flat.length) % Math.max(1, flat.length));
        else if (e.key === "Home") setAt(0);
        else if (e.key === "End") setAt(flat.length - 1);
        else if (e.key === "Enter") run(flat[active]?.c);
        else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <D.Title className="sr-only">Command palette</D.Title>
      <style href="asta-command-palette" precedence="asta">{`
          @keyframes kit-cmd-fade { from { opacity: 0 } }
          @keyframes kit-cmd-fade-out { to { opacity: 0 } }
        `}</style>
      <div className="flex items-center gap-2.5 px-4 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
        <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="10.75" cy="10.75" r="6.75" />
          <path d="m15.75 15.75 4.75 4.75" />
        </svg>
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setAt(0);
          }}
          placeholder={placeholder}
          aria-label="Search commands"
          name="q"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={flat[active] ? `${listId}-${flat[active].c.id}` : undefined}
          aria-autocomplete="list"
          className="h-14 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-mute"
        />
        <Keys keys="Esc" />
      </div>

      <div ref={list} id={listId} role="listbox" aria-label="Results" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1.5">
        {sections.map((s) => (
          <div key={s.group} role="group" aria-label={s.group} className="mb-1 last:mb-0">
            <p className="px-2.5 pb-1 pt-2 text-[12px] font-medium text-mute">{s.group}</p>
            {s.items.map(({ c, hits }) => {
              n += 1;
              const i = n;
              const on = i === active;
              return (
                <div
                  key={c.id}
                  id={`${listId}-${c.id}`}
                  role="option"
                  aria-selected={on}
                  data-index={i}
                  onPointerMove={() => at !== i && setAt(i)}
                  onClick={() => run(c)}
                  className={cx(
                    "flex h-11 cursor-pointer items-center gap-3 rounded-[10px] px-2 text-[14.5px] text-ink",
                    on && "bg-ink/8",
                  )}
                >
                  {c.icon && (
                    <span
                      className={cx(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-md [&_svg]:h-4 [&_svg]:w-4",
                        on ? "bg-brand text-on-brand" : "bg-ink/6 text-mute",
                      )}
                    >
                      {c.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">
                    <Highlight text={c.label} hits={hits} />
                  </span>
                  {c.hint && <span className="shrink-0 text-[12.5px] text-mute">{c.hint}</span>}
                  {c.shortcut && <Keys keys={c.shortcut} />}
                  {on && (
                    <svg
                      viewBox="0 0 24 24"
                      className="h-3.5 w-3.5 shrink-0 text-mute"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M20 4v7.5a2.5 2.5 0 0 1-2.5 2.5H4" />
                      <path d="m10 8-6 6 6 6" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        ))}
        {flat.length === 0 && (
          <div className="flex flex-col items-center px-4 py-10 text-center" role="status">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/6 text-mute">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="10.75" cy="10.75" r="6.75" />
                <path d="m15.75 15.75 4.75 4.75" />
                <path d="M8 10.75h5.5" />
              </svg>
            </span>
            <p className="mt-3 text-[14px] text-ink">No results for &ldquo;{q}&rdquo;</p>
            <p className="mt-1 text-[13px] text-mute">Try a shorter word, or fewer letters.</p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-4 px-4 py-2.5 text-[12px] text-mute shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
        {[
          ["↑↓", "Navigate"],
          ["↵", "Open"],
          ["Esc", "Close"],
        ].map(([k, l]) => (
          <span key={l} className="flex items-center gap-1.5">
            <Keys keys={k} />
            {l}
          </span>
        ))}
        <span className="ml-auto hidden tabular-nums sm:inline">
          {flat.length} {flat.length === 1 ? "result" : "results"}
        </span>
      </div>
    </D.Content>
  );

  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      {contained ? (
        <>
          {overlay}
          {content}
        </>
      ) : (
        <D.Portal>
          {overlay}
          {content}
        </D.Portal>
      )}
    </D.Root>
  );
}

export default CommandPalette;
