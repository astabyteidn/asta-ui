"use client";

import { useId, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui240-in { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui240 * { animation: none !important } }
`;

export interface ListSpan {
  name: string;
  /** e.g. "api", "postgres". */
  service: string;
  /** Milliseconds from the trace start. */
  start: number;
  duration: number;
  /** Nesting level, 0 for the root. */
  depth: number;
  error?: boolean;
}

export interface TraceSummary {
  id: string;
  /** The root operation, e.g. "POST /checkout". */
  name: string;
  /** Short time, e.g. "12s ago". */
  when: string;
  spans: ListSpan[];
}

export interface TraceListProps {
  traces?: TraceSummary[];
  title?: string;
  /** Traces slower than this many ms count as slow. */
  slowAfter?: number;
  /** Trace id open on mount. */
  defaultOpen?: string | null;
  /** Called when a trace is opened, e.g. to fetch more detail. */
  onOpen?: (id: string) => void;
  loading?: boolean;
  className?: string;
}

const T = (id: string, name: string, when: string, spans: ListSpan[]): TraceSummary => ({ id, name, when, spans });
const TRACES: TraceSummary[] = [
  T("7f2a91", "POST /checkout", "12s ago", [
    { name: "POST /checkout", service: "api", start: 0, duration: 842, depth: 0 },
    { name: "auth.verify", service: "api", start: 6, duration: 38, depth: 1 },
    { name: "SELECT cart_items", service: "postgres", start: 48, duration: 61, depth: 1 },
    { name: "payments.charge", service: "payments", start: 118, duration: 640, depth: 1 },
    { name: "POST gateway /v1/charges", service: "payments", start: 130, duration: 602, depth: 2 },
    { name: "INSERT orders", service: "postgres", start: 764, duration: 44, depth: 1 },
    { name: "queue.publish order.paid", service: "worker", start: 812, duration: 22, depth: 1 },
  ]),
  T("c41e07", "GET /v2/invoices", "40s ago", [
    { name: "GET /v2/invoices", service: "api", start: 0, duration: 128, depth: 0 },
    { name: "auth.verify", service: "api", start: 4, duration: 21, depth: 1 },
    { name: "SELECT invoices", service: "postgres", start: 28, duration: 74, depth: 1 },
    { name: "cache.set", service: "redis", start: 104, duration: 9, depth: 1 },
  ]),
  T("9be3d2", "POST /files/upload", "1m ago", [
    { name: "POST /files/upload", service: "api", start: 0, duration: 2310, depth: 0 },
    { name: "storage.put", service: "storage", start: 12, duration: 2240, depth: 1, error: true },
    { name: "retry storage.put", service: "storage", start: 1220, duration: 1032, depth: 2, error: true },
  ]),
  T("1d8f55", "GET /v2/me", "2m ago", [
    { name: "GET /v2/me", service: "api", start: 0, duration: 46, depth: 0 },
    { name: "cache.get", service: "redis", start: 3, duration: 4, depth: 1 },
  ]),
];

const ms = (n: number) => (n < 1000 ? `${Math.round(n)} ms` : `${(n / 1000).toFixed(2)} s`);
const total = (t: TraceSummary) => Math.max(1, ...t.spans.map((s) => s.start + s.duration));
const failed = (t: TraceSummary) => t.spans.some((s) => s.error);

type Filter = "all" | "errors" | "slow";

/**
 * aui-240 · Recent traces as a scannable list. Each row has a status word, the root operation, a tiny waterfall,
 * the duration and the span count. Filter to errors or slow ones, sort by duration, and open a row to read its
 * spans on a shared axis without leaving the list.
 */
export function TraceList({ traces = TRACES, title = "Recent traces", slowAfter = 500, defaultOpen = null, onOpen, loading, className }: TraceListProps) {
  const id = useId();
  const [filter, setFilter] = useState<Filter>("all");
  const [byDuration, setByDuration] = useState(false);
  const [open, setOpen] = useState<string | null>(defaultOpen);

  const counts = { all: traces.length, errors: traces.filter(failed).length, slow: traces.filter((t) => total(t) >= slowAfter).length };
  let list = traces.filter((t) => (filter === "errors" ? failed(t) : filter === "slow" ? total(t) >= slowAfter : true));
  if (byDuration) list = [...list].sort((a, b) => total(b) - total(a));

  const toggle = (tid: string) => {
    const next = open === tid ? null : tid;
    setOpen(next);
    if (next) onOpen?.(next);
  };

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={cx(
        "aui240 w-full max-w-[640px] rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-trace-waterfall-aui-240" precedence="asta">
        {CSS}
      </style>
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <h3 id={`${id}-t`} className="text-[15px] font-medium tracking-[-0.01em]">
          {title}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Filter traces" className="flex rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {(["all", "errors", "slow"] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className="rounded-[7px] px-2.5 py-1 text-[12px] font-medium capitalize text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
              >
                {f} <span className="ml-0.5 tabular-nums text-mute">{counts[f]}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={byDuration}
            onClick={() => setByDuration((b) => !b)}
            className="h-7 rounded-[7px] bg-paper px-2.5 text-[12px] font-medium text-ink-2 outline-none shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,color,transform] duration-150 hover:text-ink active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] aria-pressed:text-brand aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-brand)_24%,transparent)]"
          >
            {byDuration ? "↓ Slowest first" : "Sort by duration"}
          </button>
        </div>
      </header>

      {loading ? (
        <ul aria-busy="true" aria-label="Loading traces" className="divide-y divide-line border-t border-line">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex h-[52px] items-center gap-3 px-5 sm:px-6">
              <span className="h-3 w-14 animate-pulse rounded bg-paper-2" />
              <span className="h-3 flex-1 animate-pulse rounded bg-paper-2" />
              <span className="h-3 w-12 animate-pulse rounded bg-paper-2" />
            </li>
          ))}
        </ul>
      ) : list.length === 0 ? (
        <p className="border-t border-line px-5 py-12 text-center text-[13px] text-mute">{filter === "errors" ? "No failed traces in this window." : filter === "slow" ? `Nothing slower than ${ms(slowAfter)}.` : "No traces yet. Send a request to see one here."}</p>
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {list.map((t) => {
            const dur = total(t);
            const err = failed(t);
            const isOpen = open === t.id;
            const pid = `${id}-${t.id}`;
            return (
              <li key={t.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={pid}
                  onClick={() => toggle(t.id)}
                  className="grid w-full grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:bg-paper-2/70 sm:px-6 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 sm:grid-cols-[64px_minmax(0,1fr)_140px_auto]"
                >
                  <span className={cx("inline-flex items-center gap-1.5 text-[12px] font-medium", err ? "text-ink" : "text-mute")}>
                    <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", err ? "bg-ink shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]" : "bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]")} />
                    {err ? "Error" : "OK"}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-mono text-[13px] text-ink">{t.name}</span>
                    <span className="mt-0.5 block truncate text-[12px] tabular-nums text-mute">
                      {t.id} · {t.spans.length} spans · {t.when}
                    </span>
                  </span>
                  {/* A tiny waterfall: one thin line per span on the trace's own scale. */}
                  <span aria-hidden className="relative hidden h-7 sm:block">
                    {t.spans.slice(0, 7).map((s, i) => (
                      <span
                        key={i}
                        className={cx("absolute h-[3px] rounded-full", s.error ? "bg-ink" : i === 0 ? "bg-[color-mix(in_srgb,var(--color-ink)_22%,var(--color-paper))]" : "bg-brand")}
                        style={{ top: i * 4, left: `${(s.start / dur) * 100}%`, width: `max(3px, ${(s.duration / dur) * 100}%)` }}
                      />
                    ))}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className={cx("text-right text-[12.5px] tabular-nums", dur >= slowAfter ? "font-medium text-ink" : "text-ink-2")}>
                      {dur >= slowAfter && <span className="sr-only">Slow, </span>}
                      {ms(dur)}
                    </span>
                    <svg viewBox="0 0 24 24" className={cx("size-3.5 text-mute transition-transform duration-200", isOpen && "rotate-180")} style={{ transitionTimingFunction: EASE }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </span>
                </button>

                {isOpen && (
                  <div id={pid} className="px-5 pb-4 sm:px-6" style={{ animation: `aui240-in .25s ${EASE} both` }}>
                    <ol aria-label={`Spans of ${t.name}`} className="space-y-1.5 rounded-[10px] bg-paper-2 p-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                      {t.spans.map((s, i) => (
                        <li key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_64px] items-center gap-3 text-[12px]">
                          <span className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: s.depth * 12 }}>
                            {s.error && (
                              <span aria-hidden className="font-medium text-ink">
                                ✕
                              </span>
                            )}
                            <span className={cx("truncate font-mono", s.error ? "font-medium text-ink" : "text-ink-2")}>{s.name}</span>
                            <span className="shrink-0 text-[11px] text-mute max-sm:hidden">{s.service}</span>
                            {s.error && <span className="sr-only">, failed</span>}
                          </span>
                          <span className="relative h-2 rounded-full bg-paper">
                            <span
                              className={cx("absolute inset-y-0 origin-left rounded-full", s.error ? "bg-ink" : s.depth === 0 ? "bg-[color-mix(in_srgb,var(--color-ink)_18%,var(--color-paper))]" : "bg-brand")}
                              style={{ left: `${(s.start / dur) * 100}%`, width: `max(2px, ${(s.duration / dur) * 100}%)` }}
                            />
                          </span>
                          <span className="text-right tabular-nums text-ink-2">{ms(s.duration)}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default TraceList;
