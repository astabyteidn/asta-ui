"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-notif-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-notif * { animation: none !important; transition: none !important } }
`;

export type NotificationKind = "mention" | "comment" | "assign" | "system";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  /** Who did it. Leave out for system notices. */
  actor?: string;
  /** What happened, after the actor's name, e.g. "mentioned you in Homepage v3". */
  text: ReactNode;
  /** A quoted line, e.g. the comment itself. */
  quote?: string;
  /** Already formatted, e.g. "5m", "Yesterday". */
  time: string;
  /** Group heading, e.g. "Today", "Earlier". */
  group: string;
  read?: boolean;
}

export interface NotificationInboxProps {
  notifications?: AppNotification[];
  /** Called when a notification is opened. It is marked read first. */
  onOpen?: (n: AppNotification) => void;
  title?: string;
  className?: string;
}

type Tab = "all" | "mentions" | "unread";

const NOTES: AppNotification[] = [
  { id: "n1", kind: "mention", actor: "Rani Putri", text: "mentioned you in Pricing page v3", quote: "Can you check the yearly toggle copy?", time: "5m", group: "Today" },
  { id: "n2", kind: "assign", actor: "Dimas Arya", text: "assigned you AST-482", time: "1h", group: "Today" },
  { id: "n3", kind: "comment", actor: "Nadia Lestari", text: "replied to your comment on Export dialog", quote: "Fixed in the last build.", time: "3h", group: "Today", read: true },
  { id: "n4", kind: "system", text: "Your November invoice is ready to download.", time: "Yesterday", group: "Earlier", read: true },
];

const initials = (n: string) => n.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

function KindMark({ kind }: { kind: NotificationKind }) {
  const d = { mention: "M10.5 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0 0v1a1.75 1.75 0 0 0 3.5 0V8a6 6 0 1 0-2.4 4.8", comment: "M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z", assign: "M8 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 13.5c.6-2.3 2.6-3.5 5-3.5s4.4 1.2 5 3.5", system: "M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM8 7.5v4M8 4.8v.1" }[kind];
  return (
    <span aria-hidden className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-paper text-ink-2 shadow-[0_0_0_1.5px_var(--color-paper),0_0_0_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
      <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </span>
  );
}

/**
 * aui-229 · A notification inbox for an app header rather than a mail client: All, Mentions and Unread tabs
 * with live counts, items grouped by day, an unread dot with a word for screen readers, mark one or all as
 * read, and a calm empty state per tab.
 */
export function NotificationInbox({ notifications = NOTES, onOpen, title = "Notifications", className }: NotificationInboxProps) {
  const uid = useId();
  const [items, setItems] = useState(notifications);
  const [tab, setTab] = useState<Tab>("all");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const unread = items.filter((n) => !n.read).length;
  const mentions = items.filter((n) => n.kind === "mention").length;
  const shown = items.filter((n) => (tab === "mentions" ? n.kind === "mention" : tab === "unread" ? !n.read : true));
  const groups = [...new Set(shown.map((n) => n.group))];
  const TABS: { id: Tab; label: string; count: number }[] = [
    { id: "all", label: "All", count: items.length },
    { id: "mentions", label: "Mentions", count: mentions },
    { id: "unread", label: "Unread", count: unread },
  ];

  const setRead = (id: string, read: boolean) => setItems((all) => all.map((n) => (n.id === id ? { ...n, read } : n)));
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + TABS.length) % TABS.length;
    setTab(TABS[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <section
      aria-labelledby={`${uid}-t`}
      className={cx(
        "asta-notif flex w-full max-w-[420px] flex-col overflow-hidden rounded-[14px] bg-paper",
        "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-notification-inbox" precedence="asta">
        {CSS}
      </style>
      <header className="flex items-center justify-between gap-3 px-5 pb-3 pt-5">
        <h3 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.015em] text-ink">
          {title}
        </h3>
        <Button variant="ghost" size="xs" className="-mr-1.5" disabled={unread === 0} onClick={() => setItems((all) => all.map((n) => ({ ...n, read: true })))}>
          Mark all as read
        </Button>
      </header>

      <div role="tablist" aria-label="Filter notifications" className="mx-5 mb-2 grid grid-cols-3 gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {TABS.map((t, i) => {
          const on = t.id === tab;
          return (
            <button
              key={t.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${uid}-tab-${t.id}`}
              aria-selected={on}
              aria-controls={`${uid}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => setTab(t.id)}
              onKeyDown={(e) => onTabKey(e, i)}
              className={cx("flex h-8 items-center justify-center gap-1.5 rounded-[7px] px-2 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50", on ? "text-ink bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:text-ink")}
            >
              {t.label}
              {t.count > 0 && <span className={cx("min-w-[18px] rounded-[5px] px-1 text-center text-[11px] tabular-nums", on && t.id === "unread" ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "text-mute")}>{t.count}</span>}
            </button>
          );
        })}
      </div>

      <div id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${tab}`} className="max-h-[420px] min-h-[220px] overflow-y-auto overscroll-contain pb-2">
        {groups.map((g) => (
          <div key={`${tab}-${g}`}>
            <p className="px-5 pb-1 pt-3 text-[12px] text-mute">{g}</p>
            <ul>
              {shown
                .filter((n) => n.group === g)
                .map((n, i) => (
                  <li key={n.id} className="group/n relative animate-[asta-notif-in_.28s_cubic-bezier(.16,1,.3,1)_both]" style={{ animationDelay: `${i * 25}ms` }}>
                    <button
                      type="button"
                      onClick={() => {
                        setRead(n.id, true);
                        onOpen?.({ ...n, read: true });
                      }}
                      className="flex w-full gap-3 px-5 py-3 pr-12 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
                    >
                      <span className="relative mt-0.5 shrink-0">
                        <span aria-hidden className={cx("flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-medium", n.actor ? "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" : "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]")}>
                          {n.actor ? initials(n.actor) : "A"}
                        </span>
                        <KindMark kind={n.kind} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cx("block text-pretty text-[13.5px] leading-snug", n.read ? "text-ink-2" : "text-ink")}>
                          {!n.read && <span className="sr-only">Unread. </span>}
                          {n.actor && <span className="font-medium text-ink">{n.actor} </span>}
                          {n.text}
                        </span>
                        {n.quote && <span className="mt-1.5 block truncate rounded-[8px] bg-paper-2 px-2.5 py-1.5 text-[12.5px] text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{n.quote}</span>}
                        <span className="mt-1 block text-[12px] text-mute tabular-nums">{n.time}</span>
                      </span>
                    </button>
                    {!n.read && <span aria-hidden className="pointer-events-none absolute right-5 top-[18px] h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] transition-opacity duration-150 group-hover/n:opacity-0 group-focus-within/n:opacity-0" />}
                    <button
                      type="button"
                      onClick={() => setRead(n.id, !n.read)}
                      aria-label={n.read ? `Mark as unread: ${n.actor ?? "notice"}` : `Mark as read: ${n.actor ?? "notice"}`}
                      className="absolute right-3 top-2.5 flex h-7 w-7 items-center justify-center rounded-[7px] text-mute opacity-0 outline-none transition-[opacity,background-color,color] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand/50 group-hover/n:opacity-100 [@media(hover:none)]:opacity-100"
                    >
                      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        {n.read ? <path d="M2.5 4h11v8.5h-11zM2.5 4.5 8 9l5.5-4.5" /> : <path d="m3.5 8.5 3 3 6-7" />}
                      </svg>
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        ))}
        {shown.length === 0 && (
          <div className="flex flex-col items-center px-6 py-10 text-center">
            <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m4 12 5.5 5.5L20 7" />
              </svg>
            </span>
            <p className="mt-3 text-[14px] font-medium tracking-[-0.01em] text-ink">{tab === "mentions" ? "No mentions yet" : "You're all caught up"}</p>
            <p className="mt-1 text-pretty text-[13px] text-mute">{tab === "mentions" ? "When someone @mentions you, it shows up here." : "New activity on your projects lands here."}</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default NotificationInbox;
