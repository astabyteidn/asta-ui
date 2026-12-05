"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CARD =
  "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_rgb(0_0_0/0.04),0_18px_40px_-22px_rgb(0_0_0/0.28)]";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const CSS = `
@keyframes aui075-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui075-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui075 * { animation: none !important; transition: none !important } }
`;
const rise = (i: number): CSSProperties => ({ animation: `aui075-in .5s ${EASE} ${60 + i * 45}ms both` });

export type CheckupImpact = "high" | "medium" | "low";

export interface CheckupItem {
  id: string;
  /** What to do, e.g. "Turn on two-factor". */
  title: string;
  /** Why it matters, one line. */
  detail: string;
  /** Label on the fix button, e.g. "Turn on". */
  action: string;
  impact: CheckupImpact;
  /** Already done. */
  done?: boolean;
}

export interface SecurityCheckupProps {
  items?: CheckupItem[];
  title?: string;
  /** Runs the fix. Resolve when it worked, reject (with a message) to show an error on that row. */
  onFix?: (id: string) => Promise<void> | void;
  /** Called when the score reaches 100. */
  onComplete?: () => void;
  className?: string;
}

const ITEMS: CheckupItem[] = [
  { id: "2fa", title: "Turn on two-factor", detail: "A code from your phone on top of your password.", action: "Turn on", impact: "high" },
  { id: "passkey", title: "Add a passkey", detail: "Sign in with Touch ID or a security key, no password.", action: "Add passkey", impact: "medium" },
  { id: "sessions", title: "Sign out 2 old sessions", detail: "Chrome on Windows and Safari on iPad, idle for 41 days.", action: "Sign out", impact: "medium" },
  { id: "recovery", title: "Add a recovery email", detail: "So you can get back in if you lose your phone.", action: "Add email", impact: "low", done: true },
  { id: "password", title: "Use a strong password", detail: "Changed 3 months ago, not found in known leaks.", action: "Change", impact: "high", done: true },
];

const WEIGHT: Record<CheckupImpact, number> = { high: 3, medium: 2, low: 1 };
const IMPACT: Record<CheckupImpact, string> = { high: "High impact", medium: "Medium impact", low: "Low impact" };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={cx("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHECK = "m4 8.3 2.6 2.6L12 5.5";
const ALERT = "M8 4.8v3.6M8 11h.01";
const Spinner = () => <span aria-hidden className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none" />;

function verdict(score: number) {
  if (score >= 100) return "Fully protected";
  if (score >= 75) return "Good, a few steps left";
  if (score >= 45) return "Needs attention";
  return "At risk";
}

/**
 * aui-075 · A security checkup. Signature: a score out of 100 with a bar of one segment per step, the open steps
 * sorted by impact with a one-click fix each, and finished steps folding into a "Done" list. Every fix can be async
 * and fails in place on its own row.
 */
export function SecurityCheckup({ items = ITEMS, title = "Security checkup", onFix, onComplete, className }: SecurityCheckupProps) {
  const [done, setDone] = useState<Set<string>>(() => new Set(items.filter((i) => i.done).map((i) => i.id)));
  const [busy, setBusy] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDone, setShowDone] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const total = items.reduce((n, i) => n + WEIGHT[i.impact], 0) || 1;
  const got = items.reduce((n, i) => n + (done.has(i.id) ? WEIGHT[i.impact] : 0), 0);
  const score = Math.round((got / total) * 100);
  const order = { high: 0, medium: 1, low: 2 };
  const open = items.filter((i) => !done.has(i.id)).sort((a, b) => order[a.impact] - order[b.impact]);
  const finished = items.filter((i) => done.has(i.id));

  const fix = async (item: CheckupItem) => {
    if (busy) return;
    setBusy(item.id);
    setErrors((e) => ({ ...e, [item.id]: "" }));
    try {
      await (onFix ? onFix(item.id) : wait(900));
      if (!alive.current) return;
      const next = new Set(done).add(item.id);
      setDone(next);
      if (items.every((i) => next.has(i.id))) onComplete?.();
    } catch (err) {
      if (!alive.current) return;
      const msg = err instanceof Error && err.message ? err.message : `Couldn't finish “${item.title.toLowerCase()}”. Try again.`;
      setErrors((e) => ({ ...e, [item.id]: msg }));
    } finally {
      if (alive.current) setBusy(null);
    }
  };

  return (
    <section aria-label={title} className={cx("aui075 w-full max-w-[520px] overflow-hidden rounded-[14px] bg-paper", CARD, className)}>
      <style href="asta-aui075" precedence="asta">
        {CSS}
      </style>

      <header className="border-b border-line p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-[15px] font-medium tracking-[-0.01em] text-ink">{title}</h2>
            <p className="mt-0.5 text-[13px] text-mute">{open.length ? `${open.length} ${open.length === 1 ? "step" : "steps"} to go` : "Nothing left to do"}</p>
          </div>
          <p className="text-right" aria-live="polite">
            <span className="text-[30px] font-normal leading-none tracking-[-0.03em] tabular-nums text-ink">{score}</span>
            <span className="text-[13px] text-mute"> / 100</span>
            <span className="mt-1 block text-[12.5px] font-medium text-ink-2">{verdict(score)}</span>
          </p>
        </div>
        {/* One segment per step, wider for the steps that matter more. */}
        <div className="mt-4 flex gap-1" role="img" aria-label={`${finished.length} of ${items.length} steps done`}>
          {items.map((i) => (
            <span key={i.id} className="relative h-1.5 overflow-hidden rounded-full bg-paper-2" style={{ flexGrow: WEIGHT[i.impact], flexBasis: 0 }}>
              <span
                className={cx("absolute inset-0 origin-left rounded-full transition-[transform] duration-500", score >= 100 ? "bg-brand" : "bg-ink")}
                style={{ transform: done.has(i.id) ? "scaleX(1)" : "scaleX(.001)", transitionTimingFunction: EASE }}
              />
            </span>
          ))}
        </div>
      </header>

      {open.length ? (
        <ul className="divide-y divide-line">
          {open.map((item, i) => {
            const err = errors[item.id];
            const working = busy === item.id;
            return (
              <li key={item.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start" style={rise(i)}>
                <span
                  className={cx(
                    "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full",
                    item.impact === "high" ? "bg-ink text-paper" : "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]",
                  )}
                >
                  <Icon d={ALERT} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-ink">{item.title}</p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">{item.detail}</p>
                  <p className="mt-1.5 text-[12px] font-medium text-mute">{IMPACT[item.impact]}</p>
                  {err && (
                    <p role="alert" className="mt-2 flex items-center gap-1.5 text-[12.5px] text-ink" style={{ animation: `aui075-in .3s ${EASE} both` }}>
                      <Icon d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 5.5v3M8 10.6h.01" className="size-3.5" />
                      {err}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => fix(item)}
                  disabled={!!busy && !working}
                  aria-busy={working || undefined}
                  className={cx(
                    "relative inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-[8px] px-3.5 text-[13px] font-medium transition-[background-color,transform,opacity] duration-150 active:scale-[.97] disabled:opacity-45",
                    item.impact === "high"
                      ? "bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_86%,var(--color-paper))]"
                      : "bg-paper text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] hover:bg-paper-2",
                    FOCUS,
                  )}
                >
                  <span className={cx(working && "opacity-0")}>{err ? "Try again" : item.action}</span>
                  {working && (
                    <span className="absolute inset-0 grid place-items-center">
                      <Spinner />
                      <span className="sr-only">Working</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 px-5 py-10 text-center" style={{ animation: `aui075-pop .5s ${EASE} both` }}>
          <span className="grid size-11 place-items-center rounded-full bg-brand text-on-brand">
            <Icon d={CHECK} className="size-5" />
          </span>
          <p className="text-[14px] font-medium text-ink">Your account is fully protected</p>
          <p className="max-w-[300px] text-[13px] text-mute">We’ll run this checkup again when something changes.</p>
        </div>
      )}

      {finished.length > 0 && (
        <div className="border-t border-line bg-paper-2/60">
          <button
            type="button"
            aria-expanded={showDone}
            onClick={() => setShowDone((s) => !s)}
            className={cx("flex w-full items-center justify-between gap-3 px-5 py-3 text-left text-[13px] font-medium text-ink-2 hover:text-ink focus-visible:ring-inset", FOCUS)}
          >
            <span>Done ({finished.length})</span>
            <Icon d="m4.5 6.5 3.5 3.5 3.5-3.5" className={cx("transition-[transform] duration-200", showDone && "rotate-180")} />
          </button>
          {showDone && (
            <ul className="px-5 pb-4">
              {finished.map((item, i) => (
                <li key={item.id} className="flex items-center gap-2.5 py-1.5 text-[13px] text-ink-2" style={rise(i)}>
                  <span className="grid size-5 place-items-center rounded-full bg-brand/12 text-brand">
                    <Icon d={CHECK} className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.title}</span>
                  <span className="text-[12px] text-mute">Done</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export default SecurityCheckup;
