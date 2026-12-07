"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface FeedEntry {
  id: string;
  /** Who did it. */
  actor: string;
  /** What they wrote or changed, shown when the group is open. */
  excerpt?: string;
  /** e.g. "8 min ago". */
  time: string;
  read?: boolean;
}

export interface FeedGroup {
  id: string;
  /** The thing they act on, e.g. "Pricing page". */
  target: string;
  /** Past-tense verb phrase, e.g. "commented on". */
  verb: string;
  /** Newest first. */
  entries: FeedEntry[];
}

export interface GroupedNotificationFeedProps {
  groups?: FeedGroup[];
  /** Called when a group is marked read. */
  onRead?: (groupId: string) => void;
  /** Called when a thread is muted or unmuted. */
  onMute?: (groupId: string, muted: boolean) => void;
  /** Called when an entry is opened. */
  onOpen?: (groupId: string, entryId: string) => void;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui224-in { from { opacity: 0; transform: translateY(-3px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui224 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

const GROUPS: FeedGroup[] = [
  {
    id: "pricing",
    target: "Pricing page",
    verb: "commented on",
    entries: [
      { id: "p1", actor: "Nadia Rahma", excerpt: "Can we show the yearly price first? Most teams pick it.", time: "8 min ago" },
      { id: "p2", actor: "Dimas Arya", excerpt: "Agree. I'd also drop the third tier on mobile.", time: "21 min ago" },
      { id: "p3", actor: "Sekar Ayu", excerpt: "Copy for the Scale plan is ready in the doc.", time: "40 min ago" },
      { id: "p4", actor: "Bayu Pratama", excerpt: "Fixed the rupiah formatting.", time: "1 h ago", read: true },
      { id: "p5", actor: "Rani Putri", excerpt: "Looks good from support's side.", time: "2 h ago", read: true },
    ],
  },
  {
    id: "launch",
    target: "Launch checklist",
    verb: "finished tasks in",
    entries: [
      { id: "l1", actor: "Dimas Arya", excerpt: "Send launch email to 4,200 customers", time: "34 min ago" },
      { id: "l2", actor: "Dimas Arya", excerpt: "Schedule the walkthrough video", time: "50 min ago" },
    ],
  },
  {
    id: "brand",
    target: "Brand guide v3.pdf",
    verb: "viewed",
    entries: [{ id: "b1", actor: "Lestari Wulan", time: "3 h ago", read: true }],
  },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/** "Nadia", "Nadia and Dimas", "Nadia, Dimas and 3 others". Each person once. */
function who(entries: FeedEntry[]) {
  const people = [...new Set(entries.map((e) => e.actor))];
  const first = (n: string) => n.split(" ")[0];
  if (people.length === 1) return people[0];
  if (people.length === 2) return `${first(people[0])} and ${first(people[1])}`;
  const rest = people.length - 2;
  return `${first(people[0])}, ${first(people[1])} and ${rest} ${rest === 1 ? "other" : "others"}`;
}

/**
 * aui-224 · A quiet feed that folds many updates into one line per thing: "Nadia, Dimas and 3 others commented
 * on Pricing page", with stacked initials and an unread count. Open a group to read each entry, mark it read, or
 * mute the thread so it stops collecting.
 */
export function GroupedNotificationFeed({ groups = GROUPS, onRead, onMute, onOpen, title = "Activity", className }: GroupedNotificationFeedProps) {
  const uid = useId();
  const [open, setOpen] = useState<string[]>([]);
  const [read, setRead] = useState<string[]>(() => groups.flatMap((g) => g.entries.filter((e) => e.read).map((e) => e.id)));
  const [muted, setMuted] = useState<string[]>([]);

  const unreadIn = (g: FeedGroup) => g.entries.filter((e) => !read.includes(e.id)).length;
  const total = groups.reduce((n, g) => n + (muted.includes(g.id) ? 0 : unreadIn(g)), 0);

  const markRead = (g: FeedGroup) => {
    setRead((r) => [...new Set([...r, ...g.entries.map((e) => e.id)])]);
    onRead?.(g.id);
  };
  const markAll = () => {
    setRead(groups.flatMap((g) => g.entries.map((e) => e.id)));
    groups.forEach((g) => unreadIn(g) && onRead?.(g.id));
  };
  const toggleMute = (g: FeedGroup) => {
    const next = !muted.includes(g.id);
    setMuted((m) => (next ? [...m, g.id] : m.filter((x) => x !== g.id)));
    if (next) setOpen((o) => o.filter((x) => x !== g.id));
    onMute?.(g.id, next);
  };

  const small = "h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40 disabled:pointer-events-none";

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui224 w-full rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-notification-center-aui-224" precedence="asta">
        {CSS}
      </style>
      <header className="flex items-start justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 id={`${uid}-h`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] tabular-nums text-mute" aria-live="polite">
            {total ? `${total} unread across ${groups.filter((g) => !muted.includes(g.id) && unreadIn(g)).length} threads` : "You're all caught up"}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAll} disabled={!total} className="shrink-0">
          Mark all read
        </Button>
      </header>

      {groups.length === 0 && <p className="text-pretty px-5 py-12 text-center text-[13px] text-mute sm:px-6">No activity yet. Updates from your pages show up here.</p>}

      <ul className="space-y-0.5 px-2 pb-2 sm:px-3 sm:pb-3">
        {groups.map((g) => {
          const isMuted = muted.includes(g.id);
          const unread = isMuted ? 0 : unreadIn(g);
          const on = open.includes(g.id);
          const people = [...new Set(g.entries.map((e) => e.actor))];
          const panel = `${uid}-${g.id}`;
          return (
            <li key={g.id} className={cx("rounded-[10px] transition-[background-color] duration-150", unread > 0 ? "bg-[color-mix(in_srgb,var(--color-brand)_4%,transparent)]" : "hover:bg-paper-2/70")}>
              <div className="flex items-start gap-3 px-3 py-3.5">
                {/* Up to three faces, the newest on top. */}
                <span aria-hidden className="relative mt-0.5 flex h-9 w-12 shrink-0">
                  {people.slice(0, 3).map((p, i) => (
                    <span
                      key={p}
                      className={cx("absolute top-0 grid h-7 w-7 place-items-center rounded-full text-[10.5px] font-medium shadow-[0_0_0_2px_var(--color-paper)]", i === 0 ? "bg-ink text-paper" : i === 1 ? "bg-[color-mix(in_srgb,var(--color-ink)_14%,var(--color-paper))] text-ink" : "bg-paper-2 text-ink-2")}
                      style={{ left: i * 9, top: i * 3, zIndex: 3 - i }}
                    >
                      {initials(p)}
                    </span>
                  ))}
                </span>

                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={panel}
                    disabled={isMuted}
                    onClick={() => setOpen((o) => (on ? o.filter((x) => x !== g.id) : [...o, g.id]))}
                    className="group -mx-1.5 flex w-[calc(100%+12px)] items-start justify-between gap-3 rounded-[8px] px-1.5 py-0.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50 disabled:cursor-default"
                  >
                    <span className={cx("text-pretty text-[13.5px] leading-snug", isMuted ? "text-mute" : "text-ink")}>
                      <span className="font-medium">{who(g.entries)}</span> {g.verb} <span className="font-medium">{g.target}</span>
                      <span className="mt-1 block text-[12px] tabular-nums text-mute">
                        {isMuted ? "Muted · new updates won't show" : `${g.entries[0].time}${g.entries.length > 1 ? ` · ${g.entries.length} updates` : ""}`}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 pt-0.5">
                      {unread > 0 && (
                        <span className="min-w-[20px] rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-center text-[11.5px] font-medium tabular-nums text-brand">
                          {unread}
                          <span className="sr-only"> unread</span>
                        </span>
                      )}
                      {!isMuted && g.entries.some((e) => e.excerpt) && (
                        <svg viewBox="0 0 24 24" className={cx("h-4 w-4 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] group-hover:text-ink", on && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      )}
                    </span>
                  </button>

                  {on && !isMuted && (
                    <div id={panel} style={{ animation: `aui224-in .3s ${EASE} both` }}>
                      <ol className="mt-2.5 space-y-0.5 rounded-[10px] bg-paper-2 p-1.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                        {g.entries.map((e) => {
                          const isNew = !read.includes(e.id);
                          return (
                            <li key={e.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setRead((r) => (r.includes(e.id) ? r : [...r, e.id]));
                                  onOpen?.(g.id, e.id);
                                }}
                                className="flex w-full items-start gap-2 rounded-[8px] px-2.5 py-2 text-left outline-none transition-[background-color,box-shadow] duration-150 hover:bg-paper hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] focus-visible:ring-2 focus-visible:ring-brand/50"
                              >
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-1.5 text-[12px] tabular-nums text-mute">
                                    <span className="font-medium text-ink">{e.actor}</span> · {e.time}
                                    {isNew && <span className="ml-auto rounded-[5px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-px text-[11px] font-medium text-brand">New</span>}
                                  </span>
                                  {e.excerpt && <span className="mt-1 block text-pretty text-[13px] leading-relaxed text-ink-2">{e.excerpt}</span>}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}

                  <div className="-ml-2.5 mt-2 flex flex-wrap gap-0.5">
                    {unread > 0 && (
                      <button type="button" onClick={() => markRead(g)} className={small}>
                        Mark as read
                      </button>
                    )}
                    <button type="button" aria-pressed={isMuted} onClick={() => toggleMute(g)} className={cx(small, "inline-flex items-center gap-1.5")}>
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-mute" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M4 11.5V7a4 4 0 0 1 8 0v4.5l1 1H3zM6.75 14h2.5" />
                        {isMuted && <path d="m2.5 2.5 11 11" />}
                      </svg>
                      {isMuted ? "Unmute" : "Mute thread"}
                    </button>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default GroupedNotificationFeed;
