"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const HAIR = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";
const KEY =
  "aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";
const BADGE = "inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50";
const CSS = `
@keyframes aui076-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui076 * { animation: none !important; transition: none !important } }
`;
const rise = (i: number): CSSProperties => ({ animation: `aui076-in .4s ${EASE} ${40 + i * 40}ms both` });

/** `current` is this browser, `new` is a device we haven't seen, `failed` is a wrong password or code. */
export type SignInStatus = "current" | "ok" | "new" | "failed";

export interface SignInEvent {
  id: string;
  device: string;
  /** City and country. */
  place: string;
  ip: string;
  /** Day heading, e.g. "Today". */
  day: string;
  /** Time of day, e.g. "09:41". */
  time: string;
  /** How they signed in, e.g. "Passkey" or "Password + code". */
  method: string;
  kind: "laptop" | "phone" | "tablet";
  status: SignInStatus;
}

export interface SignInActivityProps {
  events?: SignInEvent[];
  title?: string;
  /** The user says a flagged sign-in was theirs. */
  onConfirm?: (id: string) => Promise<void> | void;
  /** The user says it wasn't. Sign out everywhere and force a new password. Reject (with a message) to show an error. */
  onSecure?: (id: string) => Promise<void> | void;
  className?: string;
}

const EVENTS: SignInEvent[] = [
  { id: "e1", device: "Chrome on macOS", place: "Bandung, Indonesia", ip: "103.47.12.8", day: "Today", time: "09:41", method: "Passkey", kind: "laptop", status: "current" },
  { id: "e2", device: "Firefox on Windows", place: "Ho Chi Minh City, Vietnam", ip: "14.161.20.77", day: "Today", time: "03:12", method: "Password + code", kind: "laptop", status: "new" },
  { id: "e3", device: "Unknown browser", place: "Frankfurt, Germany", ip: "185.220.101.4", day: "Today", time: "03:05", method: "Wrong password, 4 tries", kind: "laptop", status: "failed" },
  { id: "e4", device: "Astabyte for iPhone", place: "Jakarta, Indonesia", ip: "180.244.3.19", day: "Yesterday", time: "18:20", method: "Face ID", kind: "phone", status: "ok" },
  { id: "e5", device: "Safari on iPad", place: "Yogyakarta, Indonesia", ip: "36.72.140.2", day: "2 Dec", time: "21:03", method: "Password + code", kind: "tablet", status: "ok" },
];

const KIND = {
  laptop: "M3 4h10v6.5H3zM1.5 12.5h13",
  phone: "M5 1.8h6v12.4H5zM7.4 12h1.2",
  tablet: "M3 2h10v12H3zM7.4 12h1.2",
};
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={cx("h-4 w-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const STATUS: Record<SignInStatus, { word: string; cls: string }> = {
  current: { word: "This browser", cls: "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand" },
  ok: { word: "Signed in", cls: `bg-paper-2 text-ink-2 ${HAIR}` },
  new: { word: "New device", cls: "bg-ink text-paper" },
  failed: { word: "Blocked", cls: "bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_40%,transparent)]" },
};

/**
 * aui-076 · Recent sign-in activity. Signature: a day-grouped timeline where new devices and blocked attempts ask
 * "Was this you?" right in the row. "It was me" clears the flag; "Secure my account" opens a short plan of what
 * happens next before it signs out every session.
 */
export function SignInActivity({ events = EVENTS, title = "Sign-in activity", onConfirm, onSecure, className }: SignInActivityProps) {
  const [cleared, setCleared] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<"all" | "review">("all");
  const [secureFor, setSecureFor] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [secured, setSecured] = useState(false);
  const alive = useRef(true);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => {
    if (secureFor) panel.current?.focus();
  }, [secureFor]);

  const flagged = (e: SignInEvent) => (e.status === "new" || e.status === "failed") && !cleared.has(e.id) && !secured;
  const review = events.filter(flagged);
  const shown = filter === "review" ? review : events;
  const days = shown.reduce<{ day: string; items: SignInEvent[] }[]>((acc, e) => {
    const last = acc[acc.length - 1];
    if (last && last.day === e.day) last.items.push(e);
    else acc.push({ day: e.day, items: [e] });
    return acc;
  }, []);

  const confirm = async (id: string) => {
    setCleared((s) => new Set(s).add(id));
    try {
      await onConfirm?.(id);
    } catch {
      if (alive.current)
        setCleared((s) => {
          const n = new Set(s);
          n.delete(id);
          return n;
        });
    }
  };

  const secure = async () => {
    if (!secureFor || busy) return;
    setBusy(true);
    setError("");
    try {
      await (onSecure ? onSecure(secureFor) : wait(1100));
      if (!alive.current) return;
      setSecured(true);
      setSecureFor(null);
    } catch (err) {
      if (alive.current) setError(err instanceof Error && err.message ? err.message : "We couldn't sign out every session. Check your connection and try again.");
    } finally {
      if (alive.current) setBusy(false);
    }
  };

  return (
    <section aria-label={title} className={cx("aui076 w-full max-w-[560px] overflow-hidden", CARD, className)}>
      <style href="asta-aui076" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <div className="min-w-0">
          <h2 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-mute" aria-live="polite">
            {secured ? (
              <>
                <Icon d="m4 8.3 2.6 2.6L12 5.5" className="h-3.5 w-3.5 text-brand" />
                Every other session is signed out.
              </>
            ) : review.length ? (
              <>
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ink shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]" />
                <span className="tabular-nums">{review.length}</span> sign-in{review.length > 1 ? "s" : ""} to review
              </>
            ) : (
              "Nothing to review"
            )}
          </p>
        </div>
        <div role="group" aria-label="Show" className={cx("inline-flex rounded-[9px] bg-paper-2 p-[3px]", HAIR)}>
          {(["all", "review"] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cx("h-7 whitespace-nowrap rounded-[7px] px-3 text-[12.5px] font-medium text-mute transition-[background-color,color,box-shadow] duration-150 hover:text-ink", KEY, FOCUS)}
            >
              {f === "all" ? "All" : "To review"}
              {f === "review" && review.length > 0 && <span className="ml-1.5 tabular-nums text-mute">{review.length}</span>}
            </button>
          ))}
        </div>
      </header>

      {secureFor && (
        <div className="px-4 pb-2 sm:px-5">
          <div
            ref={panel}
            tabIndex={-1}
            role="region"
            aria-label="Secure your account"
            className={cx("rounded-[12px] bg-paper-2 p-4 outline-none sm:p-5", HAIR)}
            style={{ animation: `aui076-in .3s ${EASE} both` }}
            onKeyDown={(e) => e.key === "Escape" && !busy && setSecureFor(null)}
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-ink text-paper">
                <Icon d="M8 1.8 2.8 4v4c0 3.2 2.3 5.4 5.2 6.2 2.9-.8 5.2-3 5.2-6.2V4L8 1.8Z" />
              </span>
              <div>
                <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">Secure your account</p>
                <p className="text-[12px] text-mute">Here’s what happens next</p>
              </div>
            </div>
            <ol className="mt-4 space-y-2 text-[13px] text-ink-2">
              {["Sign out every session except this one", "Ask for a new password on next sign-in", "Block the device that wasn't you"].map((s, i) => (
                <li key={s} className="flex items-center gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-paper text-[11px] font-medium tabular-nums text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                    {i + 1}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
            {error && (
              <p role="alert" className="mt-3 flex items-start gap-1.5 text-[12.5px] text-ink">
                <Icon d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 5.5v3M8 10.6h.01" className="mt-px h-3.5 w-3.5" />
                {error}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" onClick={secure} loading={busy}>
                Sign out everywhere
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSecureFor(null)} disabled={busy}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {days.length ? (
        <div className="max-h-[440px] overflow-y-auto overscroll-contain pb-3">
          {days.map((g) => (
            <div key={g.day}>
              <p className="sticky top-0 z-[1] bg-paper/95 px-5 pb-1 pt-3 text-[12px] font-medium text-mute sm:px-6">{g.day}</p>
              <ul className="px-2 sm:px-3">
                {g.items.map((e, i) => {
                  const ask = flagged(e);
                  const st = STATUS[e.status === "new" && !ask ? "ok" : e.status];
                  return (
                    <li
                      key={e.id}
                      className={cx("relative flex gap-3 rounded-[10px] px-3 py-3 transition-[background-color] duration-150", ask ? "bg-paper-2/70" : "hover:bg-paper-2/70")}
                      style={rise(i)}
                    >
                      <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px]", ask ? "bg-ink text-paper" : cx("bg-paper-2 text-mute", HAIR))}>
                        <Icon d={KIND[e.kind]} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{e.device}</p>
                            <span className={cx(BADGE, st.cls)}>{e.status === "failed" ? "Blocked" : st.word}</span>
                          </div>
                          <span className="shrink-0 pt-px text-[12px] tabular-nums text-mute">{e.time}</span>
                        </div>
                        <p className="mt-0.5 text-[13px] text-ink-2">{e.place}</p>
                        <p className="mt-0.5 text-[12px] text-mute">
                          {e.method} · <span className="font-mono text-[11.5px] tabular-nums">{e.ip}</span>
                        </p>
                        {ask && (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="mr-1 w-full text-[12.5px] font-medium text-ink sm:w-auto">Was this you?</span>
                            <Button size="xs" variant="outline" onClick={() => confirm(e.id)}>
                              Yes, it was me
                            </Button>
                            <Button
                              size="xs"
                              onClick={() => {
                                setError("");
                                setSecureFor(e.id);
                              }}
                            >
                              No, secure my account
                            </Button>
                          </div>
                        )}
                        {cleared.has(e.id) && (
                          <p className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink-2" style={{ animation: `aui076-in .3s ${EASE} both` }}>
                            <Icon d="m4 8.3 2.6 2.6L12 5.5" className="h-3.5 w-3.5 text-brand" />
                            Marked as you
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5 px-6 pb-12 pt-8 text-center">
          <span className={cx("mb-1 grid h-10 w-10 place-items-center rounded-[10px] bg-paper-2 text-ink", HAIR)}>
            <Icon d="M8 1.8 2.8 4v4c0 3.2 2.3 5.4 5.2 6.2 2.9-.8 5.2-3 5.2-6.2V4L8 1.8ZM5.6 8.2l1.7 1.7 3.2-3.4" className="h-5 w-5" />
          </span>
          <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">All clear</p>
          <p className="text-[13px] text-mute">Every recent sign-in has been checked.</p>
        </div>
      )}
    </section>
  );
}

export default SignInActivity;
