"use client";

import { useId, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui242-bar { from { transform: scaleY(0.04) } }
@keyframes aui242-in { from { opacity: 0; transform: translateY(-4px) } }
@media (prefers-reduced-motion: reduce) { .aui242 * { animation: none !important; transition-duration: 0s !important } }`;

export interface KeyEndpoint {
  path: string;
  requests: number;
}

export interface UsageKey {
  id: string;
  name: string;
  /** Shown as `prefix••••`. */
  prefix: string;
  env: "live" | "test";
  /** Requests per day, oldest first. */
  daily: number[];
  /** Requests in the current minute and the limit. */
  rate: { used: number; limit: number };
  /** Share of requests that failed, 0–1. */
  errorRate: number;
  endpoints?: KeyEndpoint[];
  lastUsed?: string;
}

export interface ApiKeyUsageProps {
  keys?: UsageKey[];
  /** Labels for `daily`, oldest first, e.g. dates. Used for the peak line. */
  days?: string[];
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** At or above this share of the rate limit the meter says "Near limit". */
  warnAt?: number;
  className?: string;
}

const series = (seed: number, base: number) => Array.from({ length: 14 }, (_, i) => Math.round(base * (0.55 + 0.45 * Math.abs(Math.sin(seed + i * 0.7))) + (i > 10 ? base * 0.2 : 0)));
const DAYS = Array.from({ length: 14 }, (_, i) => `${20 + i > 30 ? 20 + i - 30 : 20 + i} ${20 + i > 30 ? "Dec" : "Nov"}`);
const KEYS: UsageKey[] = [
  { id: "k1", name: "Production server", prefix: "ak_live_8c1e", env: "live", daily: series(1, 4200), rate: { used: 412, limit: 600 }, errorRate: 0.004, lastUsed: "Just now", endpoints: [{ path: "POST /v1/orders", requests: 21840 }, { path: "GET /v1/products", requests: 17220 }, { path: "POST /v1/webhooks/ack", requests: 6310 }] },
  { id: "k2", name: "Checkout worker", prefix: "ak_live_51fa", env: "live", daily: series(3, 1800), rate: { used: 571, limit: 600 }, errorRate: 0.031, lastUsed: "8 s ago", endpoints: [{ path: "POST /v1/payments", requests: 14100 }, { path: "GET /v1/payments/:id", requests: 9050 }] },
  { id: "k3", name: "Analytics export", prefix: "ak_live_c03d", env: "live", daily: series(5, 260), rate: { used: 4, limit: 120 }, errorRate: 0, lastUsed: "2 h ago", endpoints: [{ path: "GET /v1/reports", requests: 2980 }] },
  { id: "k4", name: "Local development", prefix: "ak_test_77b2", env: "test", daily: series(7, 140), rate: { used: 12, limit: 100 }, errorRate: 0.12, lastUsed: "Yesterday", endpoints: [{ path: "POST /v1/orders", requests: 980 }, { path: "GET /v1/products", requests: 610 }] },
];

const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (n: number) => `${(n * 100).toFixed(n > 0 && n < 0.01 ? 1 : 0)}%`;

/** Fourteen bars, the last one darker: today. Heights scale to the key's own peak. */
function Spark({ data, label }: { data: number[]; label: string }) {
  const max = Math.max(1, ...data);
  return (
    <span role="img" aria-label={label} className="flex h-7 w-[92px] shrink-0 items-end gap-[2px]">
      {data.map((v, i) => (
        <span
          key={i}
          className={cx("w-[4.5px] origin-bottom rounded-full", i === data.length - 1 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_14%,transparent)]")}
          style={{ height: `${Math.max(6, (v / max) * 100)}%`, animation: `aui242-bar .5s cubic-bezier(.16,1,.3,1) ${i * 18}ms both` }}
        />
      ))}
    </span>
  );
}

/** Rate limit for this minute. The fill is a scaled bar (transform), with the numbers and a word beside it. */
function RateMeter({ used, limit, warnAt }: { used: number; limit: number; warnAt: number }) {
  const share = Math.min(1, used / Math.max(1, limit));
  const near = share >= warnAt;
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className="flex items-baseline justify-between gap-2 text-[12px]">
        <span className="tabular-nums text-ink-2">
          {fmt(used)}/{fmt(limit)}
          <span className="text-mute"> a min</span>
        </span>
        {near && <span className="whitespace-nowrap font-medium text-ink">▲ Near limit</span>}
      </span>
      <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]" role="meter" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} aria-label="Rate limit used this minute">
        <span className={cx("absolute inset-0 origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]", near ? "bg-ink" : "bg-brand")} style={{ transform: `scaleX(${share})` }} />
      </span>
    </span>
  );
}

/**
 * API keys by traffic: Live and Test tabs, and per key a 14-day request chart, requests today, this minute's rate
 * limit and the error rate. A key near its limit says so in words. Open a row to see its busiest endpoints.
 */
export function ApiKeyUsage({ keys = KEYS, days = DAYS, loading, warnAt = 0.85, className }: ApiKeyUsageProps) {
  const uid = useId();
  const [env, setEnv] = useState<"live" | "test">("live");
  const [sort, setSort] = useState<"traffic" | "name">("traffic");
  const [open, setOpen] = useState<string | null>(null);

  const list = keys
    .filter((k) => k.env === env)
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.daily[b.daily.length - 1] - a.daily[a.daily.length - 1]));
  const today = list.reduce((n, k) => n + (k.daily[k.daily.length - 1] ?? 0), 0);
  const count = (e: "live" | "test") => keys.filter((k) => k.env === e).length;

  return (
    <section aria-labelledby={`${uid}-t`} className={cx("aui242 w-full rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-api-keys-aui-242" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-end justify-between gap-3 px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
        <div>
          <h3 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.01em] text-ink">
            Key usage
          </h3>
          <p className="mt-1 text-[13px] tabular-nums text-mute">{loading ? "Loading traffic…" : `${fmt(today)} requests today across ${list.length} ${list.length === 1 ? "key" : "keys"}`}</p>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor={`${uid}-sort`} className="sr-only">
            Sort keys
          </label>
          <select id={`${uid}-sort`} value={sort} onChange={(e) => setSort(e.target.value as "traffic" | "name")} className="h-8 rounded-[8px] bg-paper-2 px-2 text-[16px] text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50 sm:text-[12.5px]">
            <option value="traffic">Most traffic</option>
            <option value="name">Name</option>
          </select>
          <div role="tablist" aria-label="Environment" className="flex rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {(["live", "test"] as const).map((e) => (
              <button
                key={e}
                type="button"
                role="tab"
                aria-selected={env === e}
                onClick={() => {
                  setEnv(e);
                  setOpen(null);
                }}
                className="h-7 rounded-[7px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-selected:bg-paper aria-selected:text-ink aria-selected:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
              >
                {e === "live" ? "Live" : "Test"} <span className="ml-0.5 tabular-nums text-mute">{count(e)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="hidden grid-cols-[minmax(0,1.4fr)_92px_minmax(0,1fr)_64px_24px] gap-4 border-y border-line px-6 py-2 text-[12px] text-mute sm:grid">
        <span>Key</span>
        <span>14 days</span>
        <span>Rate limit</span>
        <span className="text-right">Errors</span>
        <span />
      </div>

      {loading ? (
        <ul aria-busy="true" aria-label="Loading keys" className="max-sm:border-t max-sm:border-line">
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-0 sm:px-6">
              <span className="flex flex-1 flex-col gap-2">
                <span className="h-3 w-32 animate-pulse rounded-full bg-paper-2 motion-reduce:animate-none" />
                <span className="h-2.5 w-20 animate-pulse rounded-full bg-paper-2 motion-reduce:animate-none" />
              </span>
              <span className="h-7 w-[92px] animate-pulse rounded-[6px] bg-paper-2 motion-reduce:animate-none" />
            </li>
          ))}
        </ul>
      ) : list.length === 0 ? (
        <p className="border-t border-line px-5 py-12 text-center text-[13px] text-mute text-pretty sm:border-0">No {env} keys yet. Create one in API keys and its traffic shows up here.</p>
      ) : (
        <ul className="max-sm:border-t max-sm:border-line">
          {list.map((k) => {
            const isOpen = open === k.id;
            const peak = k.daily.indexOf(Math.max(...k.daily));
            const todayN = k.daily[k.daily.length - 1] ?? 0;
            const yday = k.daily[k.daily.length - 2] ?? todayN;
            const change = yday ? (todayN - yday) / yday : 0;
            const total = k.endpoints?.reduce((n, e) => n + e.requests, 0) ?? 0;
            return (
              <li key={k.id} className="border-b border-line last:border-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-${k.id}`}
                  onClick={() => setOpen(isOpen ? null : k.id)}
                  className="grid w-full grid-cols-[minmax(0,1fr)_92px] items-center gap-x-4 gap-y-3 px-5 py-3.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper-2/70 focus-visible:bg-paper-2/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 sm:grid-cols-[minmax(0,1.4fr)_92px_minmax(0,1fr)_64px_24px] sm:px-6"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{k.name}</span>
                    <span className="mt-0.5 block truncate text-[12px] tabular-nums text-mute">
                      <span className="font-mono">{k.prefix}••••</span> · {fmt(todayN)} today{" "}
                      <span className="text-ink-2">
                        ({change >= 0 ? "↑ +" : "↓ −"}
                        {pct(Math.abs(change))})
                      </span>
                    </span>
                  </span>
                  <Spark data={k.daily} label={`${fmt(todayN)} requests today. Peak ${fmt(k.daily[peak])} on ${days[peak] ?? `day ${peak + 1}`}.`} />
                  <span className="col-span-2 sm:col-span-1">
                    <RateMeter used={k.rate.used} limit={k.rate.limit} warnAt={warnAt} />
                  </span>
                  <span className="text-[12.5px] tabular-nums text-ink-2 max-sm:hidden sm:text-right">
                    {k.errorRate >= 0.05 ? <span className="font-medium text-ink">! {pct(k.errorRate)}</span> : pct(k.errorRate)}
                  </span>
                  <svg viewBox="0 0 24 24" className={cx("h-4 w-4 justify-self-end text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)] max-sm:hidden", isOpen && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>
                {isOpen && (
                  <div id={`${uid}-${k.id}`} className="px-5 pb-4 sm:px-6" style={{ animation: "aui242-in .25s cubic-bezier(.16,1,.3,1) both" }}>
                    <div className="rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                      <p className="flex flex-wrap justify-between gap-2 text-[12px] text-mute">
                        <span>Busiest endpoints, last 14 days</span>
                        <span>
                          Errors {pct(k.errorRate)} · last used {k.lastUsed ?? "never"}
                        </span>
                      </p>
                      <ul className="mt-3 space-y-2.5">
                        {(k.endpoints ?? []).map((e) => (
                          <li key={e.path} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-[12.5px]">
                            <span className="truncate font-mono text-ink">{e.path}</span>
                            <span className="tabular-nums text-ink-2">{fmt(e.requests)}</span>
                            <span className="col-span-2 h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                              <span className="block h-full origin-left rounded-full bg-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]" style={{ transform: `scaleX(${total ? e.requests / total : 0})` }} />
                            </span>
                          </li>
                        ))}
                        {!k.endpoints?.length && <li className="text-[12.5px] text-mute">No requests in the last 14 days.</li>}
                      </ul>
                    </div>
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

export default ApiKeyUsage;
