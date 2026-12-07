"use client";

import { useId, useState, type ReactNode } from "react";
import { Avatar } from "@/components/kit/avatar";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type ActivityKind = "comment" | "change" | "create" | "attach";

export interface ActivityItem {
  id: string;
  actor: string;
  /** Avatar image URL. Initials show without one. */
  avatar?: string;
  kind: ActivityKind;
  /** The sentence after the name, e.g. "moved this to In review". */
  action: ReactNode;
  /** Group heading, e.g. "Today". Consecutive items with the same day share one heading. */
  day: string;
  /** Short time, e.g. "10:42". */
  time: string;
  /** The comment text, for `comment` items. */
  body?: ReactNode;
}

export interface ActivityFeedProps {
  items?: ActivityItem[];
  title?: string;
  /** How many items show before "Show earlier activity". */
  initialCount?: number;
  /** Adds a comment box at the bottom. Return a promise to show a pending state. */
  onComment?: (text: string) => void | Promise<void>;
  loading?: boolean;
  className?: string;
}

const ITEMS: ActivityItem[] = [
  { id: "a1", actor: "Nadia Rahma", kind: "comment", action: "commented", day: "Today", time: "10:42", body: "Pricing table looks right on mobile now. Can we ship it with Friday's release?" },
  { id: "a2", actor: "Dimas Arya", kind: "change", action: <>moved this to <b className="font-medium text-ink">In review</b></>, day: "Today", time: "09:15" },
  { id: "a3", actor: "Dimas Arya", kind: "attach", action: <>attached <b className="font-medium text-ink">pricing-mobile.png</b></>, day: "Today", time: "09:14" },
  { id: "a4", actor: "Rani Putri", kind: "change", action: <>set priority to <b className="font-medium text-ink">High</b></>, day: "Yesterday", time: "16:03" },
  { id: "a5", actor: "Rani Putri", kind: "comment", action: "commented", day: "Yesterday", time: "15:58", body: "The yearly toggle should remember the last choice." },
  { id: "a6", actor: "Bima Saputra", kind: "create", action: "opened this issue", day: "Mon 2 Dec", time: "11:20" },
];

const ICON: Record<ActivityKind, string> = {
  comment: "M3 4.5h10v6.5H7l-3 2.5v-2.5H3z",
  change: "M3 6h8.5L9 3.5M13 10H4.5L7 12.5",
  create: "M8 3.5v9M3.5 8h9",
  attach: "m10.5 5-4.6 4.6a1.4 1.4 0 0 0 2 2l4.8-4.8a2.8 2.8 0 0 0-4-4L4 7.5a4.2 4.2 0 0 0 6 6l3.5-3.5",
};

/**
 * aui-159 · The activity history of a record, newest first. Comments get a bubble, changes stay one quiet line
 * with an icon, items are grouped under day headings, older entries fold away, and a comment box closes the list.
 */
export function ActivityFeed({ items = ITEMS, title = "Activity", initialCount = 4, onComment, loading, className }: ActivityFeedProps) {
  const uid = useId();
  const [all, setAll] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const shown = all ? items : items.slice(0, initialCount);
  const hidden = items.length - shown.length;

  const send = async () => {
    const t = text.trim();
    if (!t || !onComment) return;
    setSending(true);
    setErr("");
    try {
      await onComment(t);
      setText("");
    } catch {
      setErr("Couldn't post your comment. It's still here, so try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      aria-label={title}
      className={cx(
        "w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] text-ink",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
        <h3 className="text-[15px] font-medium tracking-[-0.015em]">{title}</h3>
        {!loading && (
          <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{items.length} updates</span>
        )}
      </header>

      {loading ? (
        <ul className="space-y-4 px-5 py-3 sm:px-6" aria-busy="true" aria-label="Loading activity">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex gap-3">
              <span className="size-8 shrink-0 animate-pulse rounded-full bg-paper-2" />
              <span className="mt-1.5 h-3 flex-1 animate-pulse rounded bg-paper-2" style={{ maxWidth: `${70 - i * 12}%` }} />
            </li>
          ))}
        </ul>
      ) : items.length === 0 ? (
        <p className="px-5 py-8 text-center text-[13px] text-mute">No activity yet. Comments and changes show up here.</p>
      ) : (
        <ol className="px-5 pb-2 sm:px-6">
          {shown.map((it, i) => {
            const newDay = i === 0 || shown[i - 1].day !== it.day;
            const last = i === shown.length - 1;
            return (
              <li key={it.id}>
                {newDay && (
                  <p className={cx("flex items-center gap-3 pb-3 text-[12px] text-mute", i > 0 && "pt-2")}>
                    {it.day}
                    <span aria-hidden className="h-px flex-1 bg-line" />
                  </p>
                )}
                <div className="relative flex gap-3 pb-4">
                  {/* The thread line joins this row to the next. */}
                  {!last && <span aria-hidden className="absolute bottom-0 left-4 top-9 w-px -translate-x-1/2 bg-line" />}
                  {it.kind === "comment" ? (
                    <Avatar name={it.actor} src={it.avatar} size="sm" />
                  ) : (
                    <span className="grid size-8 shrink-0 place-items-center">
                      <span className="grid size-6 place-items-center rounded-full bg-paper text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
                        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d={ICON[it.kind]} />
                        </svg>
                      </span>
                    </span>
                  )}
                  <div className="min-w-0 flex-1 pt-1.5">
                    <p className="flex items-baseline justify-between gap-3 text-[13.5px] leading-snug text-ink-2">
                      <span className="min-w-0">
                        <span className="font-medium text-ink">{it.actor}</span> {it.action}
                      </span>
                      <time className="shrink-0 text-[12px] tabular-nums text-mute">{it.time}</time>
                    </p>
                    {it.body && (
                      <div className="mt-2 text-pretty rounded-[10px] rounded-tl-[4px] bg-paper-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{it.body}</div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {hidden > 0 && !loading && (
        <div className="px-5 pb-4 sm:px-6">
          <Button variant="soft" size="sm" onClick={() => setAll(true)} className="w-full">
            Show {hidden} earlier {hidden === 1 ? "update" : "updates"}
          </Button>
        </div>
      )}

      {onComment && (
        <form
          className="rounded-b-[14px] border-t border-line bg-[color-mix(in_srgb,var(--color-paper-2)_50%,var(--color-paper))] px-5 pb-3 pt-4 sm:px-6"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <label htmlFor={`${uid}-c`} className="sr-only">
            Write a comment
          </label>
          <div className="flex items-end gap-2">
            <textarea
              id={`${uid}-c`}
              name="comment"
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder="Looks good, shipping Friday"
              className="min-h-10 min-w-0 flex-1 resize-none rounded-[9px] bg-paper px-3 py-2 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] transition-shadow duration-200 [field-sizing:content] placeholder:text-mute focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] sm:text-[14px]"
            />
            <Button type="submit" variant="solid" disabled={!text.trim()} loading={sending}>
              Post comment
            </Button>
          </div>
          <p className="mt-1.5 min-h-[16px] text-[12px] text-mute" aria-live="polite">
            {err ? <span className="font-medium text-ink">{err}</span> : "⌘ Enter to post"}
          </p>
        </form>
      )}
    </section>
  );
}

export default ActivityFeed;
