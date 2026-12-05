"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui077-open { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
@keyframes aui077-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui077-spin { to { transform: rotate(360deg) } }
@keyframes aui077-pulse { 0%, 100% { opacity: .55 } 50% { opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .aui077 * { animation-duration: 1ms !important; animation-iteration-count: 1 !important } }
`;

export interface WebhookLogEntry {
  id: string;
  /** Event type, e.g. "invoice.paid". */
  event: string;
  /** HTTP status code. null when the endpoint never answered (timeout, DNS, TLS). */
  status: number | null;
  /** Round trip in ms. */
  durationMs: number;
  /** When it was sent (epoch ms). */
  at: number;
  /** The JSON body that was sent. */
  request: string;
  /** What the endpoint answered, if anything. */
  response?: string;
  /** 1 for the first try, 2+ for retries. */
  attempt?: number;
}

export interface WebhookDeliveryLogProps {
  /** Newest first. */
  deliveries?: WebhookLogEntry[];
  /** The endpoint these deliveries went to. */
  endpoint?: string;
  /** Resend one delivery and return the new attempt. Reject when it couldn’t be sent. */
  onResend?: (entry: WebhookLogEntry) => Promise<WebhookLogEntry>;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** Load error, shown instead of the list. */
  error?: string;
  /** Override "now" for relative times. */
  now?: number;
  className?: string;
}

const T0 = Date.UTC(2026, 11, 5, 9, 30);
const body = (event: string, extra: string) => `{\n  "id": "evt_${event.length}${extra.length}k2",\n  "type": "${event}",\n  "data": {\n    ${extra}\n  }\n}`;
const SAMPLE: WebhookLogEntry[] = [
  { id: "d1", event: "invoice.paid", status: 200, durationMs: 182, at: T0 - 40_000, request: body("invoice.paid", `"invoice": "inv_1042",\n    "amount": 1240000,\n    "currency": "IDR"`), response: `{ "ok": true }` },
  { id: "d2", event: "customer.updated", status: 500, durationMs: 1204, at: T0 - 6 * 60_000, request: body("customer.updated", `"customer": "cus_rani",\n    "email": "rani@astabyte.com"`), response: `Internal Server Error` },
  { id: "d3", event: "subscription.created", status: null, durationMs: 10_000, at: T0 - 22 * 60_000, request: body("subscription.created", `"plan": "growth",\n    "seats": 12`) },
  { id: "d4", event: "invoice.created", status: 204, durationMs: 96, at: T0 - 64 * 60_000, request: body("invoice.created", `"invoice": "inv_1042"`), response: "" },
];

const ago = (t: number, now: number) => {
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86400)} d ago`;
};
const ok = (e: WebhookLogEntry) => e.status !== null && e.status >= 200 && e.status < 300;
const ms = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}s` : `${n}ms`);

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("size-4 shrink-0", className)}>
      <path d={d} />
    </svg>
  );
}

/** The result as a code and a word, with its own icon, so it never relies on colour. */
function Outcome({ e }: { e: WebhookLogEntry }) {
  const good = ok(e);
  return (
    <span className={cx("inline-flex w-[104px] shrink-0 items-center gap-1.5 text-[12.5px] font-medium tabular-nums", good ? "text-ink-2" : "text-ink")}>
      {good ? (
        <Icon d="m4 8.5 2.5 2.5L12 5.5" className="size-3.5 text-brand" />
      ) : (
        <span className="flex size-3.5 items-center justify-center rounded-[4px] bg-ink text-[10px] font-semibold leading-none text-paper" aria-hidden>
          !
        </span>
      )}
      {e.status ?? "—"} {good ? "OK" : e.status === null ? "Timeout" : "Failed"}
    </span>
  );
}

/**
 * aui-077 · A delivery log for one webhook endpoint. Filter by outcome or event, open a row to read the exact
 * request and response, copy the payload, and resend any delivery. A resend shows its own pending row, then
 * lands on top as a new attempt.
 */
export function WebhookDeliveryLog({ deliveries = SAMPLE, endpoint = "https://api.astabyte.com/hooks/billing", onResend, loading, error, now = T0, className }: WebhookDeliveryLogProps) {
  const uid = useId();
  const [rows, setRows] = useState(deliveries);
  const [src, setSrc] = useState(deliveries);
  if (src !== deliveries) {
    setSrc(deliveries);
    setRows(deliveries);
  }
  const [filter, setFilter] = useState<"all" | "failed">("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [view, setView] = useState<"request" | "response">("request");
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const failed = rows.filter((r) => !ok(r)).length;
  const shown = useMemo(() => rows.filter((r) => (filter === "all" || !ok(r)) && r.event.toLowerCase().includes(query.trim().toLowerCase())), [rows, filter, query]);

  const resend = async (e: WebhookLogEntry) => {
    if (!onResend || pending) return;
    setPending(e.id);
    setNote("");
    try {
      const next = await onResend(e);
      setRows((r) => [next, ...r]);
      setOpen(next.id);
      setView("response");
      setNote(ok(next) ? `Resent ${e.event}. The endpoint answered ${next.status}.` : `Resent ${e.event}, but it failed again with ${next.status ?? "a timeout"}.`);
    } catch {
      setNote(`Couldn’t resend ${e.event}. Check your connection and try again.`);
    } finally {
      setPending(null);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setNote("Copy is blocked in this browser. Select the payload and copy it by hand.");
    }
  };

  const tabBtn = (v: "all" | "failed", label: string, count: number) => (
    <button
      type="button"
      aria-pressed={filter === v}
      onClick={() => setFilter(v)}
      className="inline-flex h-8 items-center gap-1.5 rounded-[7px] px-3 text-[13px] font-medium text-mute outline-none transition-[background-color,color] duration-200 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
    >
      {label}
      <span className="tabular-nums text-mute">{count}</span>
    </button>
  );

  return (
    <section aria-labelledby={`${uid}-t`} className={cx("aui077 w-full overflow-hidden rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className)}>
      <style href="asta-aui077" precedence="asta">{CSS}</style>
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-line p-4 sm:px-5">
        <div className="min-w-0">
          <h2 id={`${uid}-t`} className="text-[15px] font-medium tracking-[-0.015em] text-ink">
            Deliveries
          </h2>
          <p className="mt-0.5 truncate font-mono text-[12px] text-mute">{endpoint}</p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div role="group" aria-label="Filter by outcome" className="flex gap-0.5 rounded-[9px] bg-paper-2 p-0.5">
            {tabBtn("all", "All", rows.length)}
            {tabBtn("failed", "Failed", failed)}
          </div>
          <label className="relative min-w-0 flex-1 sm:w-44 sm:flex-none">
            <span className="sr-only">Filter by event</span>
            <Icon d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.5-1.5L14 14" className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-mute" />
            <input
              type="search"
              name="event"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="invoice.paid"
              autoComplete="off"
              className="h-9 w-full rounded-[8px] bg-paper-2 pl-8 pr-2.5 text-[16px] text-ink outline-none placeholder:text-mute focus-visible:ring-2 focus-visible:ring-brand/50 sm:text-[13px]"
            />
          </label>
        </div>
      </header>

      {error ? (
        <div role="alert" className="flex items-start gap-2.5 p-5 text-[13.5px] text-ink">
          <Icon d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" className="mt-0.5" />
          <span>
            <b className="font-medium">Couldn’t load deliveries.</b> {error}
          </span>
        </div>
      ) : loading ? (
        <ul aria-busy="true" aria-label="Loading deliveries">
          {[0, 1, 2, 3].map((i) => (
            <li key={i} className="flex h-[52px] items-center gap-4 border-b border-line px-4 last:border-0 sm:px-5">
              {[90, 150, 60].map((w, j) => (
                <span key={j} className="h-3 rounded bg-paper-2 animate-[aui077-pulse_1.4s_ease-in-out_infinite]" style={{ width: w, animationDelay: `${i * 120}ms` }} />
              ))}
            </li>
          ))}
        </ul>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center gap-1 px-5 py-12 text-center">
          <p className="text-[14px] font-medium text-ink">{rows.length === 0 ? "No deliveries yet" : filter === "failed" && !query ? "Nothing failed" : "No matching deliveries"}</p>
          <p className="text-[13px] text-mute">{rows.length === 0 ? "Send a test event to see it here." : filter === "failed" && !query ? "Every delivery in this list got a 2xx answer." : "Try another event name."}</p>
        </div>
      ) : (
        <ul className="max-h-[440px] overflow-y-auto overscroll-contain">
          {pending && (
            <li className="flex h-[52px] items-center gap-3 border-b border-line px-4 text-[13px] text-mute animate-[aui077-in_.4s_cubic-bezier(.16,1,.3,1)_both] sm:px-5" aria-live="polite">
              <span className="size-3.5 rounded-full border-2 border-current border-r-transparent animate-[aui077-spin_.8s_linear_infinite]" aria-hidden />
              Resending {rows.find((r) => r.id === pending)?.event}…
            </li>
          )}
          {shown.map((e) => {
            const isOpen = open === e.id;
            const payload = view === "request" ? e.request : e.response || "(empty body)";
            return (
              <li key={e.id} className="border-b border-line last:border-0 animate-[aui077-in_.4s_cubic-bezier(.16,1,.3,1)_both]">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-${e.id}`}
                  onClick={() => {
                    setOpen(isOpen ? null : e.id);
                    setView("request");
                  }}
                  className="flex min-h-[52px] w-full items-center gap-3 px-4 py-2 text-left outline-none transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,transparent)] focus-visible:bg-[color-mix(in_srgb,var(--color-ink)_4%,transparent)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 sm:px-5"
                >
                  <Outcome e={e} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono text-[13px] text-ink">{e.event}</span>
                    <span className="block text-[12px] text-mute sm:hidden">
                      {ago(e.at, now)} · {ms(e.durationMs)}
                    </span>
                  </span>
                  {(e.attempt ?? 1) > 1 && <span className="shrink-0 rounded-[5px] bg-paper-2 px-1.5 text-[11px] leading-[18px] text-ink-2">Retry {e.attempt! - 1}</span>}
                  <span className="hidden w-16 shrink-0 text-right text-[12.5px] tabular-nums text-mute sm:block">{ms(e.durationMs)}</span>
                  <span className="hidden w-20 shrink-0 text-right text-[12.5px] text-mute sm:block">{ago(e.at, now)}</span>
                  <Icon d="m6 4 4 4-4 4" className={cx("size-3.5 text-mute transition-transform duration-300 ease-[cubic-bezier(.16,1,.3,1)]", isOpen && "rotate-90")} />
                </button>
                {isOpen && (
                  <div id={`${uid}-${e.id}`} className="px-4 pb-4 animate-[aui077-open_.35s_cubic-bezier(.16,1,.3,1)_both] sm:px-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                      <div role="group" aria-label="Payload" className="flex gap-0.5 rounded-[8px] bg-paper-2 p-0.5">
                        {(["request", "response"] as const).map((v) => (
                          <button
                            key={v}
                            type="button"
                            aria-pressed={view === v}
                            onClick={() => setView(v)}
                            className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium capitalize text-mute outline-none transition-[background-color,color] duration-200 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink"
                          >
                            {v}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => copy(payload)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
                        >
                          <Icon d={copied ? "m4 8.5 2.5 2.5L12 5.5" : "M5.5 5.5v-2h7v7h-2M3.5 5.5h7v7h-7z"} className="size-3.5" />
                          {copied ? "Copied" : "Copy payload"}
                        </button>
                        {onResend && (
                          <button
                            type="button"
                            disabled={!!pending}
                            onClick={() => resend(e)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-ink px-2.5 text-[12.5px] font-medium text-paper outline-none transition-[opacity,transform] duration-150 active:scale-[0.97] disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                          >
                            <Icon d="M2.5 8a5.5 5.5 0 0 1 9.6-3.6M13.5 8a5.5 5.5 0 0 1-9.6 3.6M12.5 2v2.5H10M3.5 14v-2.5H6" className="size-3.5" />
                            Resend
                          </button>
                        )}
                      </div>
                    </div>
                    <pre className="max-h-56 overflow-auto overscroll-contain rounded-[10px] bg-paper-2 p-3 font-mono text-[12px] leading-relaxed text-ink-2">
                      {view === "response" && e.status === null ? "No response. The endpoint didn’t answer within 10 seconds." : payload}
                    </pre>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className={cx("px-4 text-[12.5px] text-mute sm:px-5", note && "border-t border-line py-3")} aria-live="polite">
        {note}
      </p>
    </section>
  );
}

export default WebhookDeliveryLog;
