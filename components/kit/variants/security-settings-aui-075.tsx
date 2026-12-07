"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const HAIR = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";
const WELL = `rounded-[10px] bg-paper-2 ${HAIR}`;
const BADGE = "inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-1.5 py-0.5 text-[11.5px] font-medium";
const BRAND_SOFT = "bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand";
const FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-brand/50";
const CSS = `
@keyframes aui075-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui075-pop { from { opacity: 0; transform: scale(.92) } to { opacity: 1; transform: none } }
@keyframes aui075-draw { from { stroke-dashoffset: 14 } to { stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: reduce) { .aui075 * { animation: none !important; transition: none !important } }
`;
const rise = (i: number): CSSProperties => ({ animation: `aui075-in .4s ${EASE} ${40 + i * 40}ms both` });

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
const IMPACT: Record<CheckupImpact, string> = { high: "High impact", medium: "Medium", low: "Low" };
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={cx("h-4 w-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const CHECK = "m4 8.3 2.6 2.6L12 5.5";
const ICONS: Record<string, string> = {
  "2fa": "M5 1.8h6v12.4H5zM7.4 12h1.2M6.8 5.5h2.4",
  passkey: "M6 9.5a3 3 0 1 1 2.6-1.5L13 12.4V14h-1.6v-1.2h-1.2v-1.2L8.6 10A3 3 0 0 1 6 9.5ZM5.4 6.4h.01",
  sessions: "M3 4h10v6.5H3zM1.5 12.5h13",
  recovery: "M2.5 4.5h11v7h-11zM2.8 4.8 8 8.6l5.2-3.8",
  password: "M4 7.2h8v6.3H4zM5.6 7.2V5.2a2.4 2.4 0 0 1 4.8 0v2",
};
const SHIELD = "M8 1.8 2.8 4v4c0 3.2 2.3 5.4 5.2 6.2 2.9-.8 5.2-3 5.2-6.2V4L8 1.8Z";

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
  const full = score >= 100;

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
    <section aria-label={title} className={cx("aui075 w-full max-w-[500px] overflow-hidden", CARD, className)}>
      <style href="asta-aui075" precedence="asta">
        {CSS}
      </style>

      <header className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px]", full ? "bg-brand text-on-brand" : cx("bg-paper-2 text-ink", HAIR))}>
              <Icon d={SHIELD} />
            </span>
            <div className="min-w-0">
              <h2 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">{title}</h2>
              <p className="mt-0.5 text-[13px] text-mute">{open.length ? `${open.length} ${open.length === 1 ? "step" : "steps"} to go` : "Nothing left to do"}</p>
            </div>
          </div>
          <p className="shrink-0 text-right" aria-live="polite">
            <span className="whitespace-nowrap">
              <span className="text-[34px] font-medium leading-none tracking-[-0.035em] tabular-nums text-ink">{score}</span>
              <span className="text-[13px] tabular-nums text-mute"> /100</span>
            </span>
            <span className={cx("mt-1.5 block text-[12px] font-medium", full ? "text-brand" : "text-ink-2")}>{verdict(score)}</span>
          </p>
        </div>
        {/* One segment per step, wider for the steps that matter more. */}
        <div className="mt-5 flex gap-1" role="img" aria-label={`${finished.length} of ${items.length} steps done`}>
          {items.map((i) => (
            <span
              key={i.id}
              className="relative h-[6px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
              style={{ flexGrow: WEIGHT[i.impact], flexBasis: 0 }}
            >
              <span
                className={cx("absolute inset-0 origin-left rounded-full transition-[transform] duration-500", full ? "bg-brand" : "bg-ink")}
                style={{ transform: done.has(i.id) ? "scaleX(1)" : "scaleX(.001)", transitionTimingFunction: EASE }}
              />
            </span>
          ))}
        </div>
      </header>

      {open.length ? (
        <ul className="space-y-1 px-2 pb-2 sm:px-3 sm:pb-3">
          {open.map((item, i) => {
            const err = errors[item.id];
            const working = busy === item.id;
            const high = item.impact === "high";
            return (
              <li key={item.id} className="flex flex-col gap-3 rounded-[10px] px-3 py-3.5 transition-[background-color] duration-150 hover:bg-paper-2/70 sm:flex-row sm:items-center" style={rise(i)}>
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2", HAIR, high ? "text-ink" : "text-mute")}>
                    <Icon d={ICONS[item.id] ?? SHIELD} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-[14px] font-medium tracking-[-0.01em] text-ink">{item.title}</p>
                      <span className={cx(BADGE, high ? BRAND_SOFT : cx("bg-paper-2 text-ink-2", HAIR))}>{IMPACT[item.impact]}</span>
                    </div>
                    <p className="mt-0.5 text-pretty text-[13px] leading-relaxed text-ink-2">{item.detail}</p>
                    {err && (
                      <p role="alert" className="mt-2 flex items-start gap-1.5 text-[12.5px] text-ink" style={{ animation: `aui075-in .3s ${EASE} both` }}>
                        <Icon d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM8 5.5v3M8 10.6h.01" className="mt-px h-3.5 w-3.5" />
                        {err}
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={high ? "solid" : "outline"}
                  onClick={() => fix(item)}
                  loading={working}
                  disabled={!!busy && !working}
                  className="ml-11 self-start sm:ml-0 sm:self-center"
                >
                  {err ? "Try again" : item.action}
                </Button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 px-6 pb-10 pt-4 text-center" style={{ animation: `aui075-pop .45s ${EASE} both` }}>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-on-brand shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={CHECK} strokeDasharray="14" style={{ animation: `aui075-draw .4s ${EASE} .15s both` }} />
            </svg>
          </span>
          <p className="mt-2 text-[14px] font-medium tracking-[-0.01em] text-ink">Your account is fully protected</p>
          <p className="max-w-[300px] text-pretty text-[13px] text-mute">We’ll run this checkup again when something changes.</p>
        </div>
      )}

      {finished.length > 0 && (
        <div className="px-4 pb-4 sm:px-5 sm:pb-5">
          <div className={WELL}>
            <button
              type="button"
              aria-expanded={showDone}
              onClick={() => setShowDone((s) => !s)}
              className={cx("flex h-11 w-full items-center justify-between gap-3 rounded-[10px] px-4 text-left text-[13px] font-medium text-ink-2 transition-[color] duration-150 hover:text-ink", FOCUS)}
            >
              <span className="flex items-center gap-2">
                <span className="grid h-4 w-4 place-items-center rounded-full bg-brand text-on-brand">
                  <Icon d={CHECK} className="h-3 w-3" />
                </span>
                Done <span className="tabular-nums text-mute">{finished.length}</span>
              </span>
              <Icon d="m4.5 6.5 3.5 3.5 3.5-3.5" className={cx("text-mute transition-[transform] duration-200", showDone && "rotate-180")} />
            </button>
            {showDone && (
              <ul className="px-4 pb-3">
                {finished.map((item, i) => (
                  <li key={item.id} className="flex h-9 items-center gap-2.5 text-[13px] text-ink-2" style={rise(i)}>
                    <Icon d={CHECK} className="text-brand" />
                    <span className="min-w-0 flex-1 truncate">{item.title}</span>
                    <span className="text-[12px] text-mute">Done</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

export default SecurityCheckup;
