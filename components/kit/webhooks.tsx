"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { ClipboardButton } from "@/components/kit/copy-button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const IN = (s = ".3s") => ({ animation: `kit-wh-in ${s} cubic-bezier(.16,1,.3,1)` });

export interface WebhookEndpoint {
  id: string;
  url: string;
  description?: string;
  events: string[];
  enabled: boolean;
  /** Recent deliveries keep failing. Shown as "Failing" while enabled. */
  failing?: boolean;
  /** Share of 2xx answers in the last 24 h, 0–100. null when nothing was sent. */
  successRate: number | null;
  /** Signing secret, e.g. "whsec_…". */
  secret: string;
}

export interface WebhookDelivery {
  id: string;
  event: string;
  /** HTTP status code. null when the server never answered. */
  status: number | null;
  durationMs: number;
  at: Date;
}

export interface WebhookEventGroup {
  /** Prefix, e.g. "invoice". */
  name: string;
  label: string;
  events: string[];
}

export interface NewWebhook {
  url: string;
  events: string[];
  description: string;
}

export type WebhookStatus = "enabled" | "disabled" | "failing";

type Maybe<T> = Promise<T> | T;

export interface WebhooksProps {
  defaultEndpoints?: WebhookEndpoint[];
  /** Recent deliveries per endpoint id, newest first. */
  defaultDeliveries?: Record<string, WebhookDelivery[]>;
  defaultSelectedId?: string;
  eventGroups?: WebhookEventGroup[];
  /** Create the endpoint on your server and return it. Reject to show an error. */
  onCreate?: (input: NewWebhook) => Maybe<WebhookEndpoint>;
  /** Reject to put the switch back. */
  onToggle?: (id: string, enabled: boolean) => Maybe<void>;
  /** Send a test event and return the delivery. Reject when it couldn't be sent. */
  onTest?: (id: string) => Maybe<WebhookDelivery>;
  /** Resend a failed delivery and return the new attempt. */
  onRetry?: (endpointId: string, deliveryId: string) => Maybe<WebhookDelivery>;
  /** Reject to keep the endpoint and show an error. */
  onDelete?: (id: string) => Maybe<void>;
  /** Shows placeholder rows in the final layout. */
  loading?: boolean;
  /** Load error, shown instead of the list. */
  error?: string | null;
  onReload?: () => void;
  /** Override "now" for relative times. */
  now?: Date;
  title?: string;
  description?: ReactNode;
  className?: string;
}

const DEFAULT_GROUPS: WebhookEventGroup[] = [
  { name: "invoice", label: "Invoices", events: ["invoice.created", "invoice.paid", "invoice.payment_failed"] },
  { name: "member", label: "Members", events: ["member.invited", "member.joined", "member.removed"] },
  { name: "deploy", label: "Deploys", events: ["deploy.started", "deploy.succeeded", "deploy.failed"] },
];

const KEYFRAMES = `@keyframes kit-wh-in { from { opacity: 0; transform: translateY(6px) } }
@keyframes kit-wh-pulse { 50% { opacity: .45 } }
@keyframes kit-wh-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .kit-wh, .kit-wh * { animation-duration: 0s !important; transition-duration: 0s !important } .kit-wh [data-wh-spin] { animation: kit-wh-pulse 1.6s ease-in-out infinite !important } }`;

const BTN =
  "inline-flex shrink-0 select-none items-center justify-center gap-1.5 whitespace-nowrap rounded-md font-medium tracking-[-0.01em] outline-none transition-[background-color,color,box-shadow,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none";
const LINE = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]";
const SOLID = `${BTN} h-8 px-3 text-[13px] bg-ink text-paper disabled:opacity-70 shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_1px_2px_rgb(0_0_0/0.16),0_6px_14px_-8px_rgb(0_0_0/0.45)] hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`;
const OUTLINE = `${BTN} h-8 px-3 text-[13px] text-ink-2 bg-paper disabled:opacity-55 ${LINE} hover:text-ink hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_26%,transparent)]`;
const GHOST = `${BTN} h-8 px-3 text-[13px] text-ink-2 hover:bg-paper-2 hover:text-ink`;
const GHOST_XS = `${BTN} h-7 px-2.5 text-[12px] text-ink-2 hover:bg-ink/7 hover:text-ink disabled:opacity-70`;
const LBL = "text-[13px] font-medium";
const FIELD = `h-10 w-full rounded-lg bg-paper px-3 text-[16px] text-ink outline-none transition-shadow duration-200 placeholder:text-mute sm:text-[14px] ${LINE} hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_24%,transparent)] focus:!shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] aria-[invalid=true]:shadow-[inset_0_0_0_1.5px_var(--color-ink)]`;
const PANEL = "flex flex-col items-center rounded-[12px] bg-paper-2 px-6 text-center";
const COLS = "@lg:grid-cols-[minmax(0,1fr)_150px_64px_72px_84px]";
const TWO = "grid gap-4 @min-[760px]:grid-cols-[minmax(0,300px)_minmax(0,1fr)]";

const WORDS: Record<number, string> = { 200: "OK", 201: "Created", 202: "Accepted", 204: "No content", 400: "Bad request", 401: "Unauthorized", 403: "Forbidden", 404: "Not found", 408: "Timeout", 410: "Gone", 429: "Too many requests", 500: "Server error", 502: "Bad gateway", 503: "Unavailable", 504: "Gateway timeout" };
const word = (c: number | null) => (c == null ? "No response" : (WORDS[c] ?? (c < 300 ? "Success" : c < 400 ? "Redirect" : c < 500 ? "Client error" : "Server error")));
const passed = (c: number | null) => c != null && c >= 200 && c < 300;
const statusOf = (e: WebhookEndpoint): WebhookStatus => (!e.enabled ? "disabled" : e.failing ? "failing" : "enabled");
const host = (u: string) => u.replace(/^https?:\/\//, "");

function ago(d: Date, now: Date) {
  const s = Math.max(0, (now.getTime() - d.getTime()) / 1000);
  if (s < 60) return "Just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function checkUrl(v: string, taken: string[]) {
  const s = v.trim();
  if (!s) return "Enter the URL that should receive events.";
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return "Enter a full URL, like https://api.yourapp.com/webhooks.";
  }
  if (u.protocol !== "https:") return "Use an https:// URL. Events carry customer data.";
  if (taken.includes(u.href)) return "This URL already has an endpoint.";
}

const Icon = ({ d, className = "h-3.5 w-3.5 shrink-0" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const PLUS = "M12 5v14M5 12h14";
const WARN = "M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01";
const OK = "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18ZM8 12.5l2.7 2.7L16 9.8";
const PAUSE = "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18ZM10 9v6M14 9v6";
const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const HOOK = "M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2M6 17l3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06M12 6l3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8";
const SEND = "M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z";

const Spinner = () => <span data-wh-spin aria-hidden className="h-3.5 w-3.5 rounded-full border-2 border-current border-r-transparent" style={{ animation: "kit-wh-spin .8s linear infinite" }} />;

/** A line that reads as an alert: icon + bold text. */
const Note = ({ children, ok }: { children: ReactNode; ok?: boolean }) => (
  <span className={cx("flex items-center gap-1.5 text-ink", !ok && "font-medium")} style={IN(".25s")}>
    <Icon d={ok ? OK : WARN} className={cx("h-3.5 w-3.5 shrink-0", ok && "text-brand")} />
    {children}
  </span>
);

/** The endpoint status in words, with its own icon. */
function Status({ s }: { s: WebhookStatus }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px]", s === "disabled" ? "text-mute" : "text-ink", s === "failing" && "font-medium")}>
      <Icon d={s === "enabled" ? OK : s === "disabled" ? PAUSE : WARN} className={cx("h-3.5 w-3.5 shrink-0", s === "enabled" && "text-brand")} />
      {s === "enabled" ? "Enabled" : s === "disabled" ? "Disabled" : "Failing"}
    </span>
  );
}

function Rate({ v }: { v: number | null }) {
  if (v == null) return <span className="text-[12.5px] text-mute">No traffic</span>;
  return (
    <span className="inline-flex items-center gap-2 text-[12.5px] tabular-nums text-ink-2">
      <span aria-hidden className="h-1 w-10 overflow-hidden rounded-full bg-ink/10">
        <span className="block h-full origin-left rounded-full bg-ink" style={{ transform: `scaleX(${v / 100})` }} />
      </span>
      {v.toFixed(v % 1 ? 1 : 0)}%<span className="sr-only"> delivered in the last 24 hours</span>
    </span>
  );
}

const Msg = ({ id, error, hint }: { id: string; error?: string; hint: string }) => (
  <p id={id} className={cx("flex min-h-4 items-center gap-1.5 text-[12px]", error ? "font-medium text-ink" : "text-mute")}>
    {error && <Icon d={WARN} />}
    {error ?? hint}
  </p>
);

/** A checkbox with the kit look. `mixed` draws a dash. */
function Box({ mixed, label, ...rest }: { checked: boolean; mixed?: boolean; label: ReactNode; onChange: () => void; name?: string; value?: string; "data-wh-focus"?: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-ink/4">
      <span className="relative grid h-[18px] w-[18px] shrink-0 place-items-center">
        <input
          type="checkbox"
          ref={(n) => {
            if (n) n.indeterminate = !!mixed;
          }}
          {...rest}
          className="peer col-start-1 row-start-1 h-[18px] w-[18px] cursor-pointer appearance-none rounded-[6px] bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)] outline-none transition-[background-color,box-shadow] duration-200 checked:bg-brand checked:shadow-none indeterminate:bg-brand indeterminate:shadow-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
        />
        <Icon d={mixed ? "M7 12h10" : CHECK} className="pointer-events-none col-start-1 row-start-1 h-3 w-3 scale-50 text-on-brand opacity-0 transition-[opacity,transform] duration-300 peer-checked:scale-100 peer-checked:opacity-100 peer-indeterminate:scale-100 peer-indeterminate:opacity-100" />
      </span>
      <span className="min-w-0 text-[13px] text-ink">{label}</span>
    </label>
  );
}

/** The signing secret, masked until revealed, with a copy button. */
function Secret({ value }: { value: string }) {
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <div className="mt-5">
      <h5 id={id} className={LBL}>
        Signing secret
      </h5>
      <p className="mt-0.5 text-[12px] text-mute">Check the Astabyte-Signature header with it to prove a request is real.</p>
      <div className="mt-2 flex flex-col gap-2 @min-[460px]:flex-row">
        <code aria-labelledby={id} className={cx("flex h-9 min-w-0 flex-1 items-center overflow-x-auto whitespace-nowrap rounded-lg bg-paper-2 px-3 font-mono text-[12.5px] text-ink-2", LINE)}>
          {shown ? value : `${value.slice(0, 6)}${"•".repeat(14)}${value.slice(-4)}`}
          {!shown && <span className="sr-only"> (hidden)</span>}
        </code>
        <span className="flex gap-2">
          <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)} className={cx(OUTLINE, "h-9 flex-1")}>
            {shown ? "Hide" : "Reveal"}
          </button>
          <ClipboardButton value={value} label="Copy" variant="outline" className="flex-1 bg-paper" />
        </span>
      </div>
    </div>
  );
}

type RetryState = "pending" | "ok" | "failed";

/** Recent deliveries. A failed one gets Retry, which shows pending, then the new result. */
function Deliveries({ rows, label, clock, retry, onRetry }: { rows: WebhookDelivery[]; label: string; clock: Date | null; retry: Record<string, RetryState>; onRetry: (d: WebhookDelivery) => void }) {
  if (!rows.length) return <p className="mt-2 rounded-[10px] bg-paper-2 px-3 py-4 text-center text-[12.5px] text-mute">No deliveries in the last 24 hours. Send a test event to see one here.</p>;
  return (
    <>
      <div aria-hidden className={cx("mt-2 hidden gap-3 px-2 pb-1.5 text-[11.5px] text-mute @lg:grid", COLS)}>
        <span>Event</span>
        <span>Response</span>
        <span className="text-right">Time</span>
        <span>When</span>
      </div>
      <ul aria-label={label} className="mt-1 flex flex-col">
        {rows.map((d) => {
          const ok = passed(d.status);
          const r = retry[d.id];
          return (
            <li key={d.id} className={cx("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 border-t border-ink/8 px-2 py-2.5 first:border-t-0", COLS)} style={IN()}>
              <code className="truncate font-mono text-[12.5px] text-ink">{d.event}</code>
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[12px] @lg:contents">
                <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums", ok ? "text-ink-2" : "font-medium text-ink")}>
                  <Icon d={ok ? OK : WARN} className={cx("h-3.5 w-3.5 shrink-0", ok && "text-brand")} />
                  {d.status ?? "—"} {word(d.status)}
                </span>
                <span className="tabular-nums text-mute @lg:text-right">{d.durationMs.toLocaleString("en-US")} ms</span>
                <span className="tabular-nums text-mute">{clock ? ago(d.at, clock) : ""}</span>
              </span>
              <span className="col-start-2 row-span-2 row-start-1 flex flex-col items-end gap-0.5 @lg:col-start-5 @lg:row-span-1">
                {!ok ? (
                  <>
                    <button type="button" data-wh-focus={`retry-${d.id}`} onClick={() => onRetry(d)} disabled={r === "pending"} aria-busy={r === "pending" || undefined} aria-label={`Retry ${d.event}`} className={GHOST_XS}>
                      {r === "pending" && <Spinner />}
                      {r === "pending" ? "Retrying…" : "Retry"}
                    </button>
                    {r === "failed" && <span className="text-[11px] font-medium text-ink">Still failing</span>}
                  </>
                ) : (
                  r === "ok" && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] text-ink-2" style={IN(".25s")}>
                      <Icon d={CHECK} className="h-3 w-3 text-brand" />
                      Retried
                    </span>
                  )
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Delete with an inline confirm. `onConfirm` resolves false to show an error. */
function Delete({ onConfirm }: { onConfirm: () => Promise<boolean> }) {
  const [state, setState] = useState<"idle" | "ask" | "busy" | "error">("idle");
  const root = useRef<HTMLDivElement>(null);
  const focus = (sel: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(sel)?.focus());
  const keep = () => (setState("idle"), focus("button"));
  const go = async () => {
    setState("busy");
    if (!(await onConfirm())) setState("error");
  };
  return (
    <div ref={root} className="mt-6 border-t border-ink/8 pt-4">
      {state === "idle" ? (
        <button type="button" data-wh-focus="delete" onClick={() => (setState("ask"), focus("[data-keep]"))} className={cx(GHOST, "-ml-3")}>
          Delete endpoint
        </button>
      ) : (
        <div role="group" aria-label="Confirm deleting this endpoint" onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), keep())} className="flex flex-wrap items-center justify-between gap-3" style={IN(".25s")}>
          <p className="min-w-0 flex-1 text-[12.5px] text-ink-2">{state === "error" ? <Note>Couldn&apos;t delete it. Try again.</Note> : "Events stop going to this URL right away. This can't be undone."}</p>
          <span className="flex gap-2">
            <button type="button" data-keep onClick={keep} className={GHOST}>
              Keep endpoint
            </button>
            <button type="button" onClick={go} disabled={state === "busy"} aria-busy={state === "busy" || undefined} className={SOLID}>
              {state === "busy" && <Spinner />}
              {state === "busy" ? "Deleting…" : "Delete endpoint"}
            </button>
          </span>
        </div>
      )}
    </div>
  );
}

// Client-only clock: null on the server, so markup matches.
let firstSeen: number | null = null;
const noop = () => () => {};
const clientNow = () => (firstSeen ??= Date.now());

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
let seq = 0;
const rid = (p: string) => `${p}${Date.now().toString(36)}${seq++}`;
// Without callbacks the component fakes a server, and marks new secrets as demo.
async function demoCreate({ url, events, description }: NewWebhook): Promise<WebhookEndpoint> {
  await wait(600);
  const tail = Array.from({ length: 24 }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]).join("");
  return { id: rid("we"), url, events, description, enabled: true, successRate: null, secret: `whsec_demo_${tail}` };
}
async function demoSend(event: string): Promise<WebhookDelivery> {
  await wait(800);
  return { id: rid("d"), event, status: 200, durationMs: 90 + Math.round(Math.random() * 160), at: new Date() };
}

const EMPTY_FORM = { url: "", events: [] as string[], description: "" };

/**
 * Webhook endpoints for a developer settings page. The list shows each URL with its events, status and 24-hour
 * success rate. Pick one to see its signing secret, switch it off, send a test event, retry failed deliveries
 * or delete it. Add endpoints with an inline form that checks for https. Stacks list over detail when narrow.
 */
export function Webhooks({
  defaultEndpoints = [],
  defaultDeliveries = {},
  defaultSelectedId,
  eventGroups = DEFAULT_GROUPS,
  onCreate = demoCreate,
  onToggle,
  onTest,
  onRetry,
  onDelete,
  loading,
  error,
  onReload,
  now: nowProp,
  title = "Webhooks",
  description = "Send events to your servers as they happen. Every request is signed, so you can check it came from Astabyte.",
  className,
}: WebhooksProps) {
  const [list, setList] = useState(defaultEndpoints);
  const [deliveries, setDeliveries] = useState(defaultDeliveries);
  const [sel, setSel] = useState(defaultSelectedId ?? defaultEndpoints[0]?.id ?? null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errs, setErrs] = useState<{ url?: string; events?: string; form?: string }>({});
  const [toggling, setToggling] = useState<string | null>(null);
  const [test, setTest] = useState<{ id: string; state: "pending" | "done" | "error"; d?: WebhookDelivery } | null>(null);
  const [retry, setRetry] = useState<Record<string, RetryState>>({});
  const [status, setStatus] = useState("");
  const [focusTick, setFocusTick] = useState(0);
  const focusRef = useRef<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLElement>(null);
  const id = useId();
  const seen = useSyncExternalStore(noop, clientNow, () => null);
  const clock = nowProp ?? (seen !== null ? new Date(seen) : null);

  // Focus moves after the DOM updates.
  const setFocusTo = (key: string) => {
    focusRef.current = key;
    setFocusTick((t) => t + 1);
  };
  useEffect(() => {
    if (!focusRef.current) return;
    root.current?.querySelector<HTMLElement>(`[data-wh-focus="${focusRef.current}"]`)?.focus();
    focusRef.current = null;
  }, [focusTick]);

  const ep = list.find((e) => e.id === sel) ?? null;
  const patch = (eid: string, p: Partial<WebhookEndpoint>) => setList((all) => all.map((e) => (e.id === eid ? { ...e, ...p } : e)));
  const taken = list.map((e) => e.url);

  const select = (eid: string, reveal = false) => {
    setSel(eid);
    // Stacked layout: bring the detail into view.
    if (reveal && root.current && root.current.clientWidth < 760) {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" }));
    }
  };
  const listKeys = (e: KeyboardEvent<HTMLUListElement>) => {
    const i = list.findIndex((x) => x.id === sel);
    const n = e.key === "ArrowDown" ? i + 1 : e.key === "ArrowUp" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : null;
    if (n == null) return;
    e.preventDefault();
    const next = list[Math.max(0, Math.min(list.length - 1, n))];
    select(next.id);
    setFocusTo(`item-${next.id}`);
  };

  const startCreate = () => {
    setOpen(true);
    setErrs({});
    setFocusTo("url");
  };
  const cancelCreate = () => {
    setOpen(false);
    setErrs({});
    setForm(EMPTY_FORM);
    setFocusTo("create");
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next = { url: checkUrl(form.url, taken), events: form.events.length ? undefined : "Pick at least one event." };
    setErrs(next);
    if (next.url || next.events) return setFocusTo(next.url ? "url" : "event-0");
    setBusy(true);
    try {
      const made = await onCreate({ url: new URL(form.url.trim()).href, events: form.events, description: form.description.trim() });
      setList((all) => [made, ...all]);
      setSel(made.id);
      setOpen(false);
      setForm(EMPTY_FORM);
      setStatus(`Endpoint added for ${host(made.url)}. It gets events right away.`);
      setFocusTo("detail");
    } catch {
      setErrs({ form: "Couldn't add the endpoint. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };
  const pick = (evs: string[], on: boolean) => setForm((f) => ({ ...f, events: on ? [...new Set([...f.events, ...evs])] : f.events.filter((x) => !evs.includes(x)) }));

  const toggle = async (e: WebhookEndpoint) => {
    const on = !e.enabled;
    patch(e.id, { enabled: on });
    setToggling(e.id);
    try {
      await onToggle?.(e.id, on);
      setStatus(on ? `${host(e.url)} turned on.` : `${host(e.url)} turned off. Events are skipped until you turn it back on.`);
    } catch {
      patch(e.id, { enabled: !on });
      setStatus(`Couldn't turn ${host(e.url)} ${on ? "on" : "off"}. Try again.`);
    } finally {
      setToggling(null);
    }
  };

  const sendTest = async (e: WebhookEndpoint) => {
    setTest({ id: e.id, state: "pending" });
    try {
      const d = await (onTest ? onTest(e.id) : demoSend(e.events[0] ?? "test.event"));
      setDeliveries((all) => ({ ...all, [e.id]: [d, ...(all[e.id] ?? [])].slice(0, 20) }));
      setTest({ id: e.id, state: "done", d });
    } catch {
      setTest({ id: e.id, state: "error" });
    }
  };

  const resend = async (eid: string, d: WebhookDelivery) => {
    setRetry((r) => ({ ...r, [d.id]: "pending" }));
    let res: RetryState = "failed";
    try {
      const n = await (onRetry ? onRetry(eid, d.id) : demoSend(d.event));
      if (passed(n.status)) res = "ok";
      setDeliveries((all) => ({ ...all, [eid]: (all[eid] ?? []).map((x) => (x.id === d.id ? { ...n, id: d.id } : x)) }));
      setStatus(`${d.event} ${res === "ok" ? "delivered" : "failed again"}: ${n.status ?? ""} ${word(n.status)}.`);
    } catch {
      setStatus(`Couldn't resend ${d.event}. Try again.`);
    }
    setRetry((r) => ({ ...r, [d.id]: res }));
    if (res === "failed") setFocusTo(`retry-${d.id}`);
  };

  const remove = async (e: WebhookEndpoint) => {
    try {
      await onDelete?.(e.id);
    } catch {
      return false;
    }
    const i = list.findIndex((x) => x.id === e.id);
    const rest = list.filter((x) => x.id !== e.id);
    const next = rest[Math.min(i, rest.length - 1)];
    setList(rest);
    setSel(next?.id ?? null);
    setStatus(`Endpoint ${host(e.url)} deleted.`);
    setFocusTo(next ? `item-${next.id}` : "create");
    return true;
  };

  const t = test && ep && test.id === ep.id ? test : null;
  const sending = t?.state === "pending";

  return (
    <div ref={root} className={cx("kit-wh @container w-full text-ink", className)}>
      <style href="asta-webhooks" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>

      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-[520px]">
          <h3 className="text-[17px] font-medium tracking-[-0.02em]">{title}</h3>
          {description && <p className="mt-1 text-[13px] leading-relaxed text-mute">{description}</p>}
        </div>
        <button type="button" data-wh-focus="create" aria-expanded={open} aria-controls={`${id}-form`} onClick={startCreate} disabled={loading || !!error} className={cx(SOLID, "disabled:opacity-45")}>
          <Icon d={PLUS} />
          Add endpoint
        </button>
      </header>

      {open && (
        <form id={`${id}-form`} onSubmit={submit} noValidate onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), cancelCreate())} className="mt-5 rounded-[12px] bg-paper-2 p-4 sm:p-5" style={IN()}>
          <div className="grid gap-5 @min-[640px]:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-url`} className={LBL}>
                Endpoint URL
              </label>
              <input
                id={`${id}-url`}
                data-wh-focus="url"
                name="url"
                type="url"
                inputMode="url"
                autoComplete="url"
                spellCheck={false}
                placeholder="https://api.yourapp.com/webhooks"
                value={form.url}
                aria-invalid={!!errs.url}
                aria-describedby={`${id}-url-msg`}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((f) => ({ ...f, url: v }));
                  // Clear a shown error once the value is fixed, but never add one while typing.
                  if (errs.url && !checkUrl(v, taken)) setErrs((x) => ({ ...x, url: undefined }));
                }}
                onBlur={() => form.url.trim() && setErrs((x) => ({ ...x, url: checkUrl(form.url, taken) }))}
                className={cx(FIELD, "font-mono sm:text-[13px]")}
              />
              <Msg id={`${id}-url-msg`} error={errs.url} hint="Must start with https://." />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-desc`} className={LBL}>
                Description <span className="font-normal text-mute">(optional)</span>
              </label>
              <input id={`${id}-desc`} name="description" type="text" autoComplete="off" maxLength={120} placeholder="e.g. Billing service" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={FIELD} />
            </div>
          </div>

          <fieldset className="mt-5 min-w-0" aria-describedby={`${id}-ev-msg`}>
            <legend className={LBL}>Events</legend>
            <div className="mb-2 mt-2 grid gap-3 @min-[600px]:grid-cols-3">
              {eventGroups.map((g, gi) => {
                const n = g.events.filter((x) => form.events.includes(x)).length;
                return (
                  <div key={g.name} role="group" aria-label={g.label} className={cx("rounded-[10px] bg-paper p-1.5", LINE)}>
                    <Box
                      checked={n === g.events.length}
                      mixed={n > 0 && n < g.events.length}
                      data-wh-focus={gi ? undefined : "event-0"}
                      onChange={() => pick(g.events, n < g.events.length)}
                      label={
                        <span className="font-medium">
                          {g.label} <span className="font-mono text-[11.5px] font-normal text-mute">{g.name}.*</span>
                        </span>
                      }
                    />
                    <div className="ml-[26px] flex flex-col">
                      {g.events.map((ev) => (
                        <Box key={ev} name="events" value={ev} checked={form.events.includes(ev)} onChange={() => pick([ev], !form.events.includes(ev))} label={<span className="font-mono text-[12px] text-ink-2">{ev.slice(g.name.length + 1)}</span>} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <Msg id={`${id}-ev-msg`} error={errs.events} hint={`${form.events.length ? `${form.events.length} selected. ` : ""}Subscribe only to what you handle.`} />
          </fieldset>

          {errs.form && (
            <p role="alert" className={cx("mt-4 rounded-lg bg-paper px-3 py-2 text-[13px]", LINE)}>
              <Note>{errs.form}</Note>
            </p>
          )}

          <div className="mt-5 flex justify-end gap-2">
            <button type="button" onClick={cancelCreate} className={GHOST}>
              Cancel
            </button>
            <button type="submit" disabled={busy} aria-busy={busy || undefined} className={SOLID}>
              {busy && <Spinner />}
              {busy ? "Adding endpoint…" : "Add endpoint"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6">
        {loading ? (
          <div aria-busy="true" aria-label="Loading webhook endpoints" className={TWO}>
            <ul className="flex flex-col gap-1.5">
              {[0, 1, 2].map((i) => (
                <li key={i} className="flex h-[88px] flex-col justify-center gap-2.5 rounded-[12px] bg-paper-2 px-4" style={{ animation: `kit-wh-pulse 1.6s ease-in-out ${i * 150}ms infinite` }}>
                  <span className="h-3 w-44 rounded-full bg-ink/8" />
                  <span className="h-2.5 w-24 rounded-full bg-ink/8" />
                </li>
              ))}
            </ul>
            <div className="h-[360px] rounded-[12px] bg-paper-2" style={{ animation: "kit-wh-pulse 1.6s ease-in-out 450ms infinite" }} />
          </div>
        ) : error ? (
          <div role="alert" className={cx(PANEL, "py-10")}>
            <Icon d={WARN} className="h-5 w-5" />
            <p className="mt-3 text-[14px] font-medium">{error}</p>
            <p className="mt-1 text-[12.5px] text-mute">Events are still being sent. Only this page couldn&apos;t load.</p>
            {onReload && (
              <button type="button" onClick={onReload} className={cx(OUTLINE, "mt-4")}>
                Try again
              </button>
            )}
          </div>
        ) : !list.length ? (
          !open && (
            <div className={cx(PANEL, "py-12")} style={IN(".4s")}>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-paper text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                <Icon d={HOOK} className="h-5 w-5" />
              </span>
              <p className="mt-4 text-[14px] font-medium">No endpoints yet</p>
              <p className="mt-1 max-w-[320px] text-[12.5px] text-mute">Add a URL and Astabyte will POST to it when invoices, members or deploys change.</p>
              <button type="button" onClick={startCreate} className={cx(SOLID, "mt-5")}>
                <Icon d={PLUS} />
                Add your first endpoint
              </button>
            </div>
          )
        ) : (
          <div className={cx(TWO, "items-start")}>
            <ul aria-label="Endpoints" onKeyDown={listKeys} className="flex flex-col gap-1.5">
              {list.map((e) => (
                <li key={e.id} style={IN(".35s")}>
                  <button
                    type="button"
                    data-wh-focus={`item-${e.id}`}
                    aria-current={e.id === sel || undefined}
                    aria-controls={`${id}-detail`}
                    onClick={() => select(e.id, true)}
                    className="flex w-full flex-col gap-1.5 rounded-[12px] px-4 py-3 text-left outline-none transition-[background-color,box-shadow] duration-150 hover:bg-paper-2/60 focus-visible:ring-2 focus-visible:ring-brand/50 aria-[current=true]:bg-paper-2 aria-[current=true]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)]"
                  >
                    <span title={e.url} className="w-full truncate font-mono text-[12.5px] font-medium">
                      {host(e.url)}
                    </span>
                    <span className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1">
                      <Status s={statusOf(e)} />
                      <Rate v={e.successRate} />
                    </span>
                    <span className="w-full truncate text-[12px] text-mute">
                      {e.events.length} {e.events.length === 1 ? "event" : "events"}
                      {e.description && ` · ${e.description}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            {ep ? (
              <section ref={detailRef} id={`${id}-detail`} key={ep.id} aria-labelledby={`${id}-dt`} className={cx("@container scroll-mt-4 rounded-[12px] bg-paper p-4 sm:p-5", LINE)} style={IN()}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h4 id={`${id}-dt`} data-wh-focus="detail" tabIndex={-1} className="break-all font-mono text-[13.5px] font-medium outline-none">
                      {ep.url}
                    </h4>
                    <p className="mt-1 text-[12.5px] text-mute">{ep.description || "No description"}</p>
                  </div>
                  <Status s={statusOf(ep)} />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-paper-2 px-3 py-2.5">
                  <span className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={ep.enabled}
                      aria-labelledby={`${id}-sw`}
                      aria-describedby={`${id}-sw-d`}
                      disabled={toggling === ep.id}
                      onClick={() => toggle(ep)}
                      className="group relative h-6 w-10 shrink-0 rounded-full bg-ink/18 outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper-2 disabled:opacity-60 aria-checked:bg-brand"
                    >
                      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-aria-checked:translate-x-4" />
                    </button>
                    <span className="min-w-0">
                      <span id={`${id}-sw`} className="block text-[13px] font-medium">
                        {ep.enabled ? "Sending events" : "Paused"}
                      </span>
                      <span id={`${id}-sw-d`} className="block text-[12px] text-mute">
                        {ep.enabled ? `${ep.events.length} events subscribed` : "Events are skipped, not queued"}
                      </span>
                    </span>
                  </span>
                  <button type="button" onClick={() => sendTest(ep)} disabled={!ep.enabled || sending} aria-busy={sending || undefined} className={OUTLINE}>
                    {sending ? <Spinner /> : <Icon d={SEND} />}
                    {sending ? "Sending…" : "Send test event"}
                  </button>
                </div>
                <p role="status" className="text-[12.5px] [&>span]:mt-2">
                  {t?.state === "done" && t.d && (
                    <Note ok={passed(t.d.status)}>
                      {passed(t.d.status) ? "Test delivered" : "Test failed"}: {t.d.status ?? ""} {word(t.d.status)} in {t.d.durationMs} ms
                    </Note>
                  )}
                  {t?.state === "error" && <Note>Couldn&apos;t send the test. Try again in a moment.</Note>}
                </p>

                <Secret value={ep.secret} />

                <div className="mt-6">
                  <h5 className={LBL}>Recent deliveries</h5>
                  <Deliveries rows={deliveries[ep.id] ?? []} label={`Recent deliveries to ${host(ep.url)}`} clock={clock} retry={retry} onRetry={(d) => resend(ep.id, d)} />
                </div>

                <Delete onConfirm={() => remove(ep)} />
              </section>
            ) : (
              <p className="rounded-[12px] bg-paper-2 px-6 py-10 text-center text-[13px] text-mute">Pick an endpoint to see its secret and deliveries.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Webhooks;
