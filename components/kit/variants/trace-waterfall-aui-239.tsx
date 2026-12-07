"use client";

import { useId } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui239-grow { from { opacity: 0; transform: scaleX(.6) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui239 * { animation: none !important } }
`;

export interface TimingPhase {
  /** e.g. "DNS lookup". */
  name: string;
  /** Milliseconds from the start of the request. */
  start: number;
  duration: number;
  /** Groups phases under a heading, e.g. "Connection". */
  group?: string;
  /** One line that explains the phase, shown on hover and to screen readers. */
  hint?: string;
}

export interface RequestTimingProps {
  method?: string;
  url?: string;
  /** HTTP status code. */
  status?: number;
  /** Transfer size, e.g. "48.2 kB". */
  size?: string;
  /** Where it came from, e.g. "Server" or "Memory cache". */
  source?: string;
  phases?: TimingPhase[];
  /** Phases slower than this many ms get a "Slow" flag. Defaults to 40% of the total. */
  slowAfter?: number;
  loading?: boolean;
  className?: string;
}

const PHASES: TimingPhase[] = [
  { name: "Queued", start: 0, duration: 4, group: "Resource scheduling", hint: "Waiting for a free connection in the browser." },
  { name: "DNS lookup", start: 4, duration: 18, group: "Connection", hint: "Resolving api.astabyte.com to an IP address." },
  { name: "Initial connection", start: 22, duration: 26, group: "Connection", hint: "Opening the TCP connection." },
  { name: "TLS handshake", start: 30, duration: 18, group: "Connection", hint: "Agreeing on encryption. Part of the connection time." },
  { name: "Request sent", start: 48, duration: 1, group: "Request and response", hint: "Uploading headers and body." },
  { name: "Waiting for server", start: 49, duration: 212, group: "Request and response", hint: "Time to first byte: the server is working on the response." },
  { name: "Content download", start: 261, duration: 37, group: "Request and response", hint: "Receiving the response body." },
];

const ms = (n: number) => (n < 1000 ? `${n < 10 ? n.toFixed(1) : Math.round(n)} ms` : `${(n / 1000).toFixed(2)} s`);

/**
 * aui-239 · The timing breakdown of one network request, like a browser's devtools: queueing, DNS, connect, TLS,
 * waiting and download on one shared axis, grouped, with the slow phase flagged in words and a one-line reading
 * of where the time went.
 */
export function RequestTiming({
  method = "GET",
  url = "https://api.astabyte.com/v2/invoices?status=open",
  status = 200,
  size = "48.2 kB",
  source = "Server",
  phases = PHASES,
  slowAfter,
  loading,
  className,
}: RequestTimingProps) {
  const id = useId();
  const total = Math.max(1, ...phases.map((p) => p.start + p.duration));
  const limit = slowAfter ?? total * 0.4;
  const slowest = phases.reduce<TimingPhase | null>((a, p) => (!a || p.duration > a.duration ? p : a), null);
  const ok = status < 400;
  const groups: { name: string; items: TimingPhase[] }[] = [];
  for (const p of phases) {
    const g = p.group ?? "";
    const last = groups[groups.length - 1];
    if (last && last.name === g) last.items.push(p);
    else groups.push({ name: g, items: [p] });
  }
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={cx(
        "aui239 w-full max-w-[620px] rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-trace-waterfall-aui-239" precedence="asta">
        {CSS}
      </style>
      <header className="p-5 pb-4 sm:p-6 sm:pb-5">
        <p id={`${id}-t`} className="flex min-w-0 items-center gap-2 text-[13px]">
          <span className="shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{method}</span>
          <span className="truncate font-mono text-[13px] text-ink" title={url}>
            {url.replace(/^https?:\/\//, "")}
          </span>
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-[10px] bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] text-[12px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:grid-cols-4">
          <div className="bg-paper-2 px-3 py-2.5">
            <dt className="text-mute">Status</dt>
            <dd className="mt-1 whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] tabular-nums text-ink">
              <span aria-hidden className={cx("mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full", ok ? "bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" : "bg-ink shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]")} />
              {status} {ok ? "OK" : "Error"}
            </dd>
          </div>
          <div className="bg-paper-2 px-3 py-2.5">
            <dt className="text-mute">Total</dt>
            <dd className="mt-1 whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] tabular-nums text-ink">{loading ? "—" : ms(total)}</dd>
          </div>
          <div className="bg-paper-2 px-3 py-2.5">
            <dt className="text-mute">Size</dt>
            <dd className="mt-1 whitespace-nowrap text-[14px] font-medium tracking-[-0.01em] tabular-nums text-ink">{size}</dd>
          </div>
          <div className="bg-paper-2 px-3 py-2.5">
            <dt className="text-mute">From</dt>
            <dd className="mt-1 truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{source}</dd>
          </div>
        </dl>
      </header>

      <div className="border-t border-line px-5 pt-4 sm:px-6">
        {/* Axis */}
        <div aria-hidden className="grid grid-cols-[minmax(0,104px)_minmax(0,1fr)_56px] gap-x-2 text-[11px] tabular-nums text-mute sm:grid-cols-[170px_1fr_72px] sm:gap-x-3">
          <span />
          <span className="relative h-4">
            {ticks.map((t) => (
              <span key={t} className={cx("absolute top-0 whitespace-nowrap", t === 0 ? "left-0" : t === 1 ? "right-0" : "-translate-x-1/2 max-sm:hidden")} style={t > 0 && t < 1 ? { left: `${t * 100}%` } : undefined}>
                {ms(total * t).replace(" ", "")}
              </span>
            ))}
          </span>
          <span />
        </div>
      </div>

      {loading ? (
        <div className="space-y-2.5 px-5 pb-5 pt-2 sm:px-6" aria-busy="true" aria-label="Loading timing">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-4 animate-pulse rounded-full bg-paper-2 motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <div className="px-5 pb-2 sm:px-6">
          {groups.map((g) => (
            <div key={g.name || "none"} role="group" aria-label={g.name || undefined} className="pt-2">
              {g.name && <p className="pb-1 text-[11px] font-medium uppercase tracking-[0.04em] text-mute">{g.name}</p>}
              <ul>
                {g.items.map((p) => {
                  const slow = p.duration >= limit;
                  const i = phases.indexOf(p);
                  return (
                    <li key={p.name} title={p.hint} className="grid grid-cols-[minmax(0,104px)_minmax(0,1fr)_56px] gap-x-2 items-center py-1.5 sm:grid-cols-[170px_1fr_72px] sm:gap-x-3">
                      <span className={cx("truncate text-[12.5px]", slow ? "font-medium text-ink" : "text-ink-2")}>
                        {p.name}
                        {p.hint && <span className="sr-only">. {p.hint}</span>}
                      </span>
                      <span className="relative h-2.5">
                        {/* Faint lane with quarter lines, then the bar itself. */}
                        <span aria-hidden className="absolute inset-0 rounded-full bg-paper-2" />
                        {ticks.slice(1, 4).map((t) => (
                          <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-paper" style={{ left: `${t * 100}%` }} />
                        ))}
                        <span
                          aria-hidden
                          className={cx("absolute inset-y-0 origin-left rounded-full", slow ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,var(--color-paper))]")}
                          style={{ left: `${(p.start / total) * 100}%`, width: `max(2px, ${(p.duration / total) * 100}%)`, animation: `aui239-grow .5s ${EASE} ${i * 45}ms both` }}
                        />
                      </span>
                      <span className="text-right text-[12px] tabular-nums text-ink-2">
                        {slow && <span className="mr-1 text-[11px] font-medium text-brand">Slow</span>}
                        {ms(p.duration)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}

      {!loading && slowest && (
        <p className="m-5 mt-3 text-pretty rounded-[10px] bg-paper-2 px-3.5 py-3 text-[13px] leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:m-6 sm:mt-3">
          <span className="font-medium text-ink">{Math.round((slowest.duration / total) * 100)}% of the time</span> went to {slowest.name.toLowerCase()}.{" "}
          {slowest.name.toLowerCase().includes("wait")
            ? "The network is fine. Look at the server: a slow query or a cold cache."
            : slowest.group === "Connection"
              ? "Reuse connections or preconnect to the host to cut this."
              : "Compress the response or send less data."}
        </p>
      )}
    </section>
  );
}

export default RequestTiming;
