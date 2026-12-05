"use client";

import { useId, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface NoticeAction {
  id: string;
  label: string;
  /** The main choice is filled, the others are outlined. */
  primary?: boolean;
  /** What the row says after this action succeeds, e.g. "You joined Kopi Senja.". */
  result: string;
}

export interface ActionNotice {
  id: string;
  /** Who it's from, for the initials. */
  from: string;
  /** One line; the name is bolded by the component. */
  text: string;
  /** e.g. "12 min ago". */
  time: string;
  /** A quote or detail under the text. */
  detail?: string;
  actions?: NoticeAction[];
  /** Set when it's already handled, with the line to show. */
  resolved?: string;
}

export interface ActionableNotificationsProps {
  items?: ActionNotice[];
  /** Run an action. Reject with an Error to show its message on the row. */
  onAction?: (noticeId: string, actionId: string) => Promise<void> | void;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui223-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui223 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

const ITEMS: ActionNotice[] = [
  {
    id: "invite",
    from: "Sekar Ayu",
    text: "invited you to the Kopi Senja workspace as an editor.",
    time: "4 min ago",
    actions: [
      { id: "accept", label: "Join workspace", primary: true, result: "You joined Kopi Senja." },
      { id: "decline", label: "Decline", result: "Invitation declined. Sekar was told." },
    ],
  },
  {
    id: "access",
    from: "Bayu Pratama",
    text: "asked for edit access to Pricing page.",
    time: "26 min ago",
    detail: "“Need to fix the yearly price before the launch email goes out.”",
    actions: [
      { id: "approve", label: "Give edit access", primary: true, result: "Bayu can now edit Pricing page." },
      { id: "deny", label: "Deny", result: "Request denied." },
    ],
  },
  {
    id: "deploy",
    from: "Astabyte Deploys",
    text: "couldn't finish the deploy of main · 8c41e2a.",
    time: "1 h ago",
    detail: "Build step “next build” exited with code 1.",
    actions: [
      { id: "retry", label: "Retry deploy", primary: true, result: "Deploy restarted. We'll tell you when it's live." },
      { id: "logs", label: "View logs", result: "Logs opened in a new tab." },
    ],
  },
  { id: "review", from: "Nadia Rahma", text: "approved your changes to Home.", time: "Yesterday", resolved: "Nothing to do." },
];

const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/**
 * aui-223 · A notification list where each row can be dealt with in place: join a workspace, approve access,
 * retry a deploy. A choice shows a spinner on that button, then the row says what happened. "Needs action" hides
 * the rest, and a cleared list says you're caught up.
 */
export function ActionableNotifications({ items = ITEMS, onAction, title = "Notifications", className }: ActionableNotificationsProps) {
  const uid = useId();
  const [done, setDone] = useState<Record<string, string>>(() => Object.fromEntries(items.filter((i) => i.resolved).map((i) => [i.id, i.resolved!])));
  const [busy, setBusy] = useState<{ notice: string; action: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [view, setViewRaw] = useState<"todo" | "all">("todo");
  // Rows handled in this view stay in place so their result is seen. They leave on the next switch.
  const [recent, setRecent] = useState<string[]>([]);
  const setView = (v: "todo" | "all") => {
    setViewRaw(v);
    setRecent([]);
  };

  const pending = items.filter((i) => !(i.id in done) && i.actions?.length);
  const shown = view === "todo" ? items.filter((i) => i.actions?.length && (!(i.id in done) || recent.includes(i.id))) : items;

  const act = async (n: ActionNotice, a: NoticeAction) => {
    if (busy) return;
    setBusy({ notice: n.id, action: a.id });
    setErrors((e) => {
      const next = { ...e };
      delete next[n.id];
      return next;
    });
    try {
      await onAction?.(n.id, a.id);
      setDone((d) => ({ ...d, [n.id]: a.result }));
      setRecent((r) => [...r, n.id]);
    } catch (err) {
      setErrors((e) => ({ ...e, [n.id]: err instanceof Error && err.message ? err.message : "That didn't go through. Try again." }));
    } finally {
      setBusy(null);
    }
  };

  const tab = (on: boolean) =>
    cx(
      "inline-flex h-8 items-center gap-1.5 rounded-[7px] px-3 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
      on ? "bg-paper text-ink shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.08)]" : "text-mute hover:text-ink",
    );

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui223 w-full rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className)}>
      <style href="asta-notification-center-aui-223" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
        <h2 id={`${uid}-h`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
          {title}
        </h2>
        <div role="group" aria-label="Show" className="inline-flex rounded-[9px] bg-paper-2 p-0.5">
          <button type="button" aria-pressed={view === "todo"} onClick={() => setView("todo")} className={tab(view === "todo")}>
            Needs action
            <span className={cx("min-w-[18px] rounded-full px-1.5 text-[11px] tabular-nums", pending.length ? "bg-brand text-on-brand" : "bg-paper-2 text-mute")}>{pending.length}</span>
          </button>
          <button type="button" aria-pressed={view === "all"} onClick={() => setView("all")} className={tab(view === "all")}>
            All
          </button>
        </div>
      </header>

      {shown.length === 0 ? (
        <div className="px-5 py-12 text-center" style={{ animation: `aui223-in .4s ${EASE} both` }}>
          <span aria-hidden className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-paper-2 text-ink">
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
          <p className="mt-3 text-[14px] font-medium text-ink">You&apos;re all caught up</p>
          <p className="mt-1 text-[13px] text-mute">Requests that need you will show up here.</p>
          {view === "todo" && items.length > 0 && (
            <button type="button" onClick={() => setView("all")} className="mt-3 h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              Show all notifications
            </button>
          )}
        </div>
      ) : (
        <ul aria-live="polite">
          {shown.map((n) => {
            const result = done[n.id];
            const err = errors[n.id];
            return (
              <li key={n.id} className="flex gap-3 border-b border-line px-4 py-4 last:border-b-0 sm:px-5" style={{ animation: `aui223-in .35s ${EASE} both` }}>
                <span aria-hidden className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-full text-[12px] font-medium", result ? "bg-paper-2 text-mute" : "bg-ink text-paper")}>
                  {initials(n.from)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cx("text-[13.5px] leading-snug", result ? "text-ink-2" : "text-ink")}>
                    <span className="font-medium text-ink">{n.from}</span> {n.text}
                  </p>
                  <p className="mt-0.5 text-[12px] text-mute">{n.time}</p>
                  {n.detail && !result && <p className="mt-2 rounded-[8px] bg-paper-2 px-3 py-2 text-[13px] leading-snug text-ink-2">{n.detail}</p>}

                  {result ? (
                    <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-ink-2" style={{ animation: `aui223-in .3s ${EASE} both` }}>
                      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="m3.5 8.5 3 3 6-7" />
                      </svg>
                      {result}
                    </p>
                  ) : (
                    n.actions && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {n.actions.map((a) => {
                          const spinning = busy?.notice === n.id && busy.action === a.id;
                          return (
                            <button
                              key={a.id}
                              type="button"
                              onClick={() => act(n, a)}
                              disabled={!!busy}
                              aria-busy={spinning || undefined}
                              className={cx(
                                "relative inline-flex h-8 items-center justify-center rounded-[7px] px-3 text-[12.5px] font-medium outline-none transition-[background-color,opacity,transform] duration-150 active:scale-[.98] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:cursor-default",
                                a.primary ? "bg-ink text-paper hover:opacity-90" : "text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:bg-paper-2",
                                busy && !spinning && "opacity-45",
                              )}
                            >
                              <span className={spinning ? "opacity-0" : ""}>{a.label}</span>
                              {spinning && (
                                <svg viewBox="0 0 16 16" className="absolute h-3.5 w-3.5 animate-spin motion-reduce:animate-none" fill="none" aria-hidden>
                                  <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
                                  <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                                </svg>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )
                  )}
                  {err && (
                    <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12.5px] font-medium text-ink">
                      <svg viewBox="0 0 16 16" className="mt-px h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
                        <circle cx="8" cy="8" r="6" />
                        <path d="M8 5v3.5M8 11h.01" />
                      </svg>
                      {err}
                    </p>
                  )}
                </div>
                {!result && (
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand">
                    <span className="sr-only">Unread</span>
                  </span>
                )}
              </li>
            );
          })}
          {view === "todo" && pending.length === 0 && <li className="px-5 py-3 text-center text-[12.5px] text-mute">That&apos;s everything that needed you.</li>}
        </ul>
      )}
    </section>
  );
}

export default ActionableNotifications;
