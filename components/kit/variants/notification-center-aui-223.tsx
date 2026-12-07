"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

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
      "inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
      on ? "bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]" : "text-mute hover:text-ink",
    );

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui223 w-full rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-notification-center-aui-223" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 id={`${uid}-h`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] text-mute tabular-nums">{pending.length ? `${pending.length} waiting on you` : "Nothing waiting on you"}</p>
        </div>
        <div role="group" aria-label="Show" className="inline-flex rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <button type="button" aria-pressed={view === "todo"} onClick={() => setView("todo")} className={tab(view === "todo")}>
            Needs action
            <span className={cx("min-w-[18px] rounded-[5px] px-1 text-center text-[11px] tabular-nums", pending.length ? "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" : "text-mute")}>{pending.length}</span>
          </button>
          <button type="button" aria-pressed={view === "all"} onClick={() => setView("all")} className={tab(view === "all")}>
            All
          </button>
        </div>
      </header>

      {shown.length === 0 ? (
        <div className="px-5 pb-12 pt-8 text-center sm:px-6" style={{ animation: `aui223-in .4s ${EASE} both` }}>
          <span aria-hidden className="mx-auto grid h-10 w-10 place-items-center rounded-[10px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m4 12 5.5 5.5L20 7" />
            </svg>
          </span>
          <p className="mt-3 text-[14px] font-medium tracking-[-0.01em] text-ink">You&apos;re all caught up</p>
          <p className="mt-1 text-[13px] text-mute">Requests that need you will show up here.</p>
          {view === "todo" && items.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => setView("all")} className="mt-4">
              Show all notifications
            </Button>
          )}
        </div>
      ) : (
        <ul aria-live="polite" className="space-y-0.5 px-2 pb-2 sm:px-3 sm:pb-3">
          {shown.map((n) => {
            const result = done[n.id];
            const err = errors[n.id];
            return (
              <li key={n.id} className="relative flex gap-3 rounded-[10px] px-3 py-3.5 transition-[background-color] duration-150 hover:bg-paper-2/70" style={{ animation: `aui223-in .35s ${EASE} both` }}>
                <span aria-hidden className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-medium transition-[background-color,color] duration-200", result ? "bg-paper-2 text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]" : "bg-ink text-paper")}>
                  {initials(n.from)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cx("text-pretty text-[13.5px] leading-snug", result ? "text-ink-2" : "text-ink")}>
                    <span className="font-medium text-ink">{n.from}</span> {n.text}
                  </p>
                  <p className="mt-1 text-[12px] text-mute tabular-nums">{n.time}</p>
                  {n.detail && !result && <p className="mt-2.5 rounded-[10px] bg-paper-2 px-3 py-2.5 text-[13px] leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{n.detail}</p>}

                  {result ? (
                    <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-ink-2" style={{ animation: `aui223-in .3s ${EASE} both` }}>
                      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="m4 12 5.5 5.5L20 7" />
                      </svg>
                      {result}
                    </p>
                  ) : (
                    n.actions && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {n.actions.map((a) => {
                          const spinning = busy?.notice === n.id && busy.action === a.id;
                          return (
                            <Button
                              key={a.id}
                              size="sm"
                              variant={a.primary ? "solid" : "outline"}
                              onClick={() => act(n, a)}
                              disabled={!!busy && !spinning}
                              loading={spinning}
                            >
                              {a.label}
                            </Button>
                          );
                        })}
                      </div>
                    )
                  )}
                  {err && (
                    <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12.5px] font-medium text-ink">
                      <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                        <circle cx="12" cy="12" r="9" />
                        <path d="M12 7.5v5" />
                        <path d="M12 16.25h.01" />
                      </svg>
                      {err}
                    </p>
                  )}
                </div>
                {!result && (
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]">
                    <span className="sr-only">Unread</span>
                  </span>
                )}
              </li>
            );
          })}
          {view === "todo" && pending.length === 0 && <li className="px-3 pb-2 pt-3 text-center text-[12.5px] text-mute">That&apos;s everything that needed you.</li>}
        </ul>
      )}
    </section>
  );
}

export default ActionableNotifications;
