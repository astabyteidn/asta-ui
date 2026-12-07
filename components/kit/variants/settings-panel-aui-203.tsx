"use client";

import { useEffect, useId, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface MatrixChannel {
  id: string;
  label: string;
}
export interface MatrixEvent {
  id: string;
  label: string;
  description?: string;
  /** Channel ids that are always on and can't be turned off, e.g. email for a failed payment. */
  required?: string[];
}
export interface MatrixGroup {
  title: string;
  events: MatrixEvent[];
}
/** Which channels are on for each event: `{ "comment": ["email", "push"] }`. */
export type MatrixValue = Record<string, string[]>;

export interface NotificationMatrixProps {
  channels?: MatrixChannel[];
  groups?: MatrixGroup[];
  defaultValue?: MatrixValue;
  /** Save after each change. Reject to put the change back and show an error. */
  onSave?: (value: MatrixValue) => Promise<void> | void;
  title?: string;
  className?: string;
}

const CSS = `
@keyframes aui203-in { from { opacity: 0; transform: translateY(2px) } to { opacity: 1; transform: none } }
@keyframes aui203-tick { from { opacity: 0; transform: scale(.6) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui203 * { animation: none !important; transition: none !important } }
`;
const EASE = "cubic-bezier(.16,1,.3,1)";

const CHANNELS: MatrixChannel[] = [
  { id: "email", label: "Email" },
  { id: "push", label: "Push" },
  { id: "slack", label: "Slack" },
];
const GROUPS: MatrixGroup[] = [
  {
    title: "Projects",
    events: [
      { id: "mention", label: "Mentions", description: "Someone @mentions you" },
      { id: "comment", label: "Comments", description: "On pages you own" },
      { id: "deploy", label: "Failed deploys", description: "A build stops with an error" },
    ],
  },
  {
    title: "Billing",
    events: [
      { id: "invoice", label: "Invoices", description: "A new invoice is ready" },
      { id: "payment", label: "Failed payments", description: "Your card was declined", required: ["email"] },
    ],
  },
  {
    title: "Team",
    events: [{ id: "member", label: "New members", description: "Someone joins the workspace" }],
  },
];
const DEFAULT: MatrixValue = { mention: ["email", "push", "slack"], comment: ["push"], deploy: ["email", "slack"], invoice: ["email"], payment: ["email"], member: [] };

function Box({ state, locked }: { state: boolean | "mixed"; locked?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "grid h-[18px] w-[18px] place-items-center rounded-[5px] transition-[background-color,box-shadow] duration-150",
        state
          ? locked
            ? "bg-[color-mix(in_srgb,var(--color-ink)_30%,var(--color-paper))] text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]"
            : "bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.14),transparent)] text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(0_0_0/0.12),0_1px_2px_color-mix(in_srgb,var(--color-brand)_30%,transparent)]"
          : "bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_20%,transparent),0_1px_1px_color-mix(in_srgb,var(--color-ink)_5%,transparent)]",
      )}
    >
      {state === "mixed" ? (
        <span className="h-[1.5px] w-2 rounded-full bg-current" />
      ) : state ? (
        <svg key="t" viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" style={{ animation: `aui203-tick .2s ${EASE} both` }}>
          <path d="m4 12 5.5 5.5L20 7" />
        </svg>
      ) : null}
    </span>
  );
}

/**
 * aui-203 · Notification preferences as a grid of events by channel. Column heads switch a channel for every
 * event (with a mixed state), required cells stay on with a lock and a reason, and each change saves on its own
 * with the result in words. A failed save puts the cell back.
 */
export function NotificationMatrix({ channels = CHANNELS, groups = GROUPS, defaultValue = DEFAULT, onSave, title = "Notifications", className }: NotificationMatrixProps) {
  const uid = useId();
  const [value, setValue] = useState(defaultValue);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const seq = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const events = groups.flatMap((g) => g.events);
  const has = (e: string, c: string) => value[e]?.includes(c) ?? false;
  const locked = (ev: MatrixEvent, c: string) => ev.required?.includes(c) ?? false;

  const commit = async (next: MatrixValue) => {
    const before = value;
    setValue(next);
    setStatus("saving");
    if (timer.current) clearTimeout(timer.current);
    const n = ++seq.current;
    try {
      await onSave?.(next);
      if (n !== seq.current) return;
      setStatus("saved");
      timer.current = setTimeout(() => setStatus("idle"), 2400);
    } catch {
      if (n !== seq.current) return;
      setValue(before);
      setStatus("error");
    }
  };

  const toggle = (ev: MatrixEvent, c: string) => {
    if (locked(ev, c)) return;
    const on = has(ev.id, c);
    commit({ ...value, [ev.id]: on ? value[ev.id].filter((x) => x !== c) : [...(value[ev.id] ?? []), c] });
  };

  const column = (c: string): boolean | "mixed" => {
    const n = events.filter((e) => has(e.id, c)).length;
    return n === 0 ? false : n === events.length ? true : "mixed";
  };
  const toggleColumn = (c: string) => {
    const turnOn = column(c) !== true;
    const next: MatrixValue = { ...value };
    for (const ev of events) {
      if (locked(ev, c)) continue;
      const cur = next[ev.id] ?? [];
      next[ev.id] = turnOn ? [...new Set([...cur, c])] : cur.filter((x) => x !== c);
    }
    commit(next);
  };

  const word = { idle: "Changes save on their own", saving: "Saving…", saved: "Saved", error: "Couldn't save that change. It was put back, try again." }[status];

  return (
    <section aria-labelledby={`${uid}-h`} className={cx("aui203 w-full overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-settings-panel-aui-203" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pb-4 pt-5 sm:px-6">
        <div className="min-w-0">
          <h2 id={`${uid}-h`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
            {title}
          </h2>
          <p className="mt-0.5 text-[13px] text-mute">Pick where each kind of update reaches you.</p>
        </div>
        <p key={status} role="status" className={cx("flex h-6 items-center gap-1.5 rounded-[6px] px-2 text-[12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]", status === "error" ? "bg-paper-2 font-medium text-ink" : status === "saved" ? "bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] text-brand" : "bg-paper-2 text-mute")} style={{ animation: `aui203-in .25s ${EASE} both` }}>
          {status === "saving" && (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" fill="none" aria-hidden>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
              <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
          {status === "saved" && (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m4 12 5.5 5.5L20 7" />
            </svg>
          )}
          {status === "error" && (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7.5v5" />
              <path d="M12 16.25h.01" />
            </svg>
          )}
          {word}
        </p>
      </header>

      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{title}: which channels send each event</caption>
        <thead>
          <tr className="border-y border-line bg-paper-2/60">
            <th scope="col" className="px-5 py-2 text-[12px] font-normal text-mute sm:px-6">
              Event
            </th>
            {channels.map((c) => {
              const st = column(c.id);
              return (
                <th key={c.id} scope="col" className="w-[64px] px-1 py-1.5 sm:w-[84px]">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={st}
                    aria-label={`${c.label} for every event`}
                    onClick={() => toggleColumn(c.id)}
                    className="mx-auto flex flex-col items-center gap-1.5 rounded-[8px] px-2 py-1.5 text-[12px] font-medium text-ink-2 outline-none transition-[background-color,box-shadow,color] duration-150 hover:bg-paper hover:text-ink hover:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)] focus-visible:ring-2 focus-visible:ring-brand/50"
                  >
                    {c.label}
                    <Box state={st} />
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g.title} className="border-b border-line last:border-b-0">
            <tr>
              <th scope="colgroup" colSpan={channels.length + 1} className="px-5 pb-1 pt-4 text-[12px] font-medium text-mute sm:px-6">
                {g.title}
              </th>
            </tr>
            {g.events.map((ev) => (
              <tr key={ev.id} className="transition-[background-color] duration-150 hover:bg-paper-2/60">
                <th scope="row" className="px-5 py-2.5 font-normal sm:px-6">
                  <span className="block text-[13.5px] font-medium tracking-[-0.005em] text-ink">{ev.label}</span>
                  {ev.description && <span className="mt-0.5 block text-[12px] leading-snug text-mute">{ev.description}</span>}
                </th>
                {channels.map((c) => {
                  const on = has(ev.id, c.id);
                  const lock = locked(ev, c.id);
                  return (
                    <td key={c.id} className="px-1 py-2.5 text-center">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on || lock}
                        aria-disabled={lock || undefined}
                        aria-label={`${ev.label} by ${c.label}${lock ? ", required" : ""}`}
                        title={lock ? "Required so you never miss a failed payment" : undefined}
                        onClick={() => toggle(ev, c.id)}
                        className={cx("relative mx-auto grid h-9 w-9 place-items-center rounded-[8px] outline-none transition-[background-color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50", lock ? "cursor-not-allowed" : "hover:bg-paper-2")}
                      >
                        <Box state={on || lock} locked={lock} />
                        {lock && (
                          <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="absolute bottom-0.5 right-0.5 h-3 w-3 text-mute" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden>
                            <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
                            <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
                            <path d="M12 14.75v2" />
                          </svg>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <p className="flex items-center gap-2 border-t border-line bg-paper-2/60 px-5 py-3 text-[12px] text-mute sm:px-6">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" />
          <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
          <path d="M12 14.75v2" />
        </svg>
        Locked cells are required for account safety.
      </p>
    </section>
  );
}

export default NotificationMatrix;
