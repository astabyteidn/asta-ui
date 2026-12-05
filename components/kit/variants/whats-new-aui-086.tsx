"use client";

import { useEffect, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `@keyframes aui086-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui086 * { animation: none !important; transition: opacity .15s linear !important } }`;

export interface StackUpdate {
  id: string;
  title: string;
  /** One or two short sentences. */
  summary: string;
  /** e.g. "2 Dec". */
  date?: string;
  /** e.g. "New", "Improved", "Fixed". */
  tag?: string;
}

export interface WhatsNewStackCardProps {
  /** Unread updates, newest first. */
  updates?: StackUpdate[];
  /** Opens the full entry. */
  onOpen?: (id: string) => void;
  /** Called with the id each time one is dismissed. */
  onDismiss?: (id: string) => void;
  /** Marks everything read at once. */
  onDismissAll?: () => void;
  /** Link to the full changelog. */
  onOpenAll?: () => void;
  /** How many cards peek out behind the top one. */
  peek?: number;
  className?: string;
}

const SAMPLE: StackUpdate[] = [
  { id: "1", tag: "New", title: "Shared views", summary: "Save a filtered table and share it with your team.", date: "2 Dec" },
  { id: "2", tag: "Improved", title: "Search as you type", summary: "Results appear while you type, across every project.", date: "28 Nov" },
  { id: "3", tag: "Fixed", title: "CSV export dates", summary: "Dates now export in your workspace time zone.", date: "21 Nov" },
];

/**
 * aui-086 · A small stack of unread updates for the foot of an app sidebar. The newest sits on top with the
 * rest peeking out behind it. Dismiss one and the next slides forward; the count says what's left.
 */
export function WhatsNewStackCard({ updates = SAMPLE, onOpen, onDismiss, onDismissAll, onOpenAll, peek = 2, className }: WhatsNewStackCardProps) {
  // Ids on their way out: they slide off while the next card moves up, then the parent drops them.
  const [leaving, setLeaving] = useState<string[]>([]);
  const [gone, setGone] = useState<string[]>([]);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((id) => window.clearTimeout(id));
  }, []);
  const list = updates.filter((u) => !gone.includes(u.id));
  const live = list.filter((u) => !leaving.includes(u.id));

  const dismiss = (id: string) => {
    setLeaving((l) => [...l, id]);
    const t = window.setTimeout(() => {
      setGone((g) => [...g, id]);
      setLeaving((l) => l.filter((x) => x !== id));
      onDismiss?.(id);
    }, 260);
    timers.current.push(t);
  };

  if (!live.length && !leaving.length)
    return (
      <div className={cx("aui086 rounded-[12px] px-3 py-2.5 text-[12.5px] text-mute shadow-[inset_0_0_0_1px_var(--color-line)]", className)} role="status">
        <style href="asta-aui086" precedence="asta">{CSS}</style>
        You’re up to date.{" "}
        {onOpenAll && (
          <button type="button" onClick={onOpenAll} className="font-medium text-ink underline decoration-[color-mix(in_srgb,var(--color-ink)_30%,transparent)] underline-offset-2 outline-none hover:decoration-ink focus-visible:ring-2 focus-visible:ring-brand/50">
            See the changelog
          </button>
        )}
      </div>
    );

  return (
    <section aria-label="What’s new" className={cx("aui086 w-full", className)}>
      <style href="asta-aui086" precedence="asta">{CSS}</style>
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink-2">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
          <span aria-live="polite">{live.length} new {live.length === 1 ? "update" : "updates"}</span>
        </p>
        {onDismissAll && live.length > 1 && (
          <button type="button" onClick={onDismissAll} className="-mr-1 h-7 rounded-[6px] px-1.5 text-[12px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
            Mark all read
          </button>
        )}
      </div>

      {/* All cards share one grid cell, so the stack is as tall as its tallest card and nothing is measured. */}
      <ol className="grid" style={{ paddingTop: Math.min(peek, Math.max(0, live.length - 1)) * 6 }}>
        {list.map((u) => {
          const out = leaving.includes(u.id);
          const depth = out ? -1 : live.indexOf(u);
          const hidden = depth > peek;
          const top = depth === 0;
          return (
            <li
              key={u.id}
              aria-hidden={!top || undefined}
              inert={!top || undefined}
              className="relative col-start-1 row-start-1 origin-top rounded-[12px] bg-paper p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_8px_20px_-14px_rgb(0_0_0/0.35)] transition-[transform,opacity] duration-300"
              style={{
                zIndex: 10 - Math.max(depth, 0) + (out ? 10 : 0),
                transform: out ? "translateX(36px) rotate(2deg)" : `translateY(${-depth * 6}px) scale(${1 - depth * 0.05})`,
                opacity: out || hidden ? 0 : 1,
                transitionTimingFunction: EASE,
              }}
            >
              <div className={cx("transition-opacity duration-200", !top && "opacity-0")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {u.tag && (
                      <span className={cx("shrink-0 rounded-[5px] px-1.5 text-[11px] font-medium leading-[18px]", u.tag === "New" ? "bg-brand/10 text-brand" : "bg-paper-2 text-ink-2")}>{u.tag}</span>
                    )}
                    {u.date && <span className="truncate text-[11.5px] text-mute">{u.date}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(u.id)}
                    aria-label={`Dismiss ${u.title}`}
                    className="-mr-1.5 -mt-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-[6px] text-mute outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                      <path d="m4.5 4.5 7 7M11.5 4.5l-7 7" />
                    </svg>
                  </button>
                </div>
                <p className="mt-1 text-[13.5px] font-medium tracking-[-0.01em] text-ink">{u.title}</p>
                <p className="mt-0.5 text-[12.5px] leading-snug text-mute">{u.summary}</p>
                {onOpen && (
                  <button
                    type="button"
                    onClick={() => onOpen(u.id)}
                    className="-mx-1.5 mt-1.5 inline-flex h-7 items-center gap-1 rounded-[6px] px-1.5 text-[12.5px] font-medium text-brand outline-none transition-colors hover:bg-brand/10 focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    Read the update
                    <span aria-hidden>→</span>
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      {onOpenAll && (
        <button type="button" onClick={onOpenAll} className="mt-2 h-7 rounded-[6px] px-1 text-[12px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
          All updates
        </button>
      )}
    </section>
  );
}

export default WhatsNewStackCard;
