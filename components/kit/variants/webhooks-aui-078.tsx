"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui078-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
@keyframes aui078-spin { to { transform: rotate(360deg) } }
@media (prefers-reduced-motion: reduce) { .aui078 * { animation-duration: 1ms !important } }
`;

export interface EndpointEventGroup {
  /** Prefix, e.g. "invoice". */
  name: string;
  events: { id: string; description: string }[];
}

export interface EndpointDraft {
  url: string;
  description: string;
  events: string[];
}

export interface EndpointTestResult {
  status: number | null;
  durationMs: number;
}

export interface WebhookEndpointFormProps {
  groups?: EndpointEventGroup[];
  /** Create the endpoint and return its signing secret. Reject with an Error to show its message. */
  onCreate?: (draft: EndpointDraft) => Promise<{ secret: string }>;
  /** Send a test event to the new endpoint. */
  onTest?: (draft: EndpointDraft) => Promise<EndpointTestResult>;
  /** Called by Cancel and by Done on the last screen. */
  onClose?: () => void;
  defaultUrl?: string;
  className?: string;
}

const GROUPS: EndpointEventGroup[] = [
  { name: "invoice", events: [{ id: "invoice.created", description: "A draft invoice is ready" }, { id: "invoice.paid", description: "Payment went through" }, { id: "invoice.overdue", description: "Unpaid after the due date" }] },
  { name: "customer", events: [{ id: "customer.created", description: "Someone signed up" }, { id: "customer.updated", description: "Email or details changed" }] },
  { name: "subscription", events: [{ id: "subscription.created", description: "A plan started" }, { id: "subscription.cancelled", description: "A plan was cancelled" }] },
];

const urlError = (v: string) => {
  const t = v.trim();
  if (!t) return "Enter the URL that should receive events.";
  let u: URL;
  try {
    u = new URL(t);
  } catch {
    return "That isn’t a full URL. Start with https://";
  }
  if (u.protocol !== "https:") return "Use https. Events carry customer data and we don’t send them over plain http.";
  if (/^(localhost|127\.|0\.0\.0\.0)/.test(u.hostname)) return "We can’t reach localhost. Use a public URL or a tunnel.";
  return "";
};

function Icon({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("size-4 shrink-0", className)}>
      <path d={d} />
    </svg>
  );
}

function Check({ checked, mixed }: { checked: boolean; mixed?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "flex size-4 shrink-0 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150",
        checked || mixed ? "bg-ink text-paper" : "bg-paper shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_28%,transparent)]",
      )}
    >
      {mixed ? <span className="h-[1.5px] w-2 rounded bg-current" /> : checked && <Icon d="m4 8.5 2.5 2.5L12 5.5" className="size-3" />}
    </span>
  );
}

const SPIN = <span className="size-3.5 rounded-full border-2 border-current border-r-transparent animate-[aui078-spin_.8s_linear_infinite]" aria-hidden />;
const BTN = "inline-flex h-10 items-center justify-center gap-2 rounded-[8px] px-4 text-[14px] font-medium outline-none transition-[background-color,opacity,transform] duration-150 active:scale-[0.98] disabled:opacity-45 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

/**
 * aui-078 · Add one webhook endpoint in two steps. Enter an https URL (checked on blur and on submit), pick
 * events by group with tri-state boxes, then get the signing secret once and send a test event before you
 * leave. A failed submit moves focus to the first field that needs fixing.
 */
export function WebhookEndpointForm({ groups = GROUPS, onCreate, onTest, onClose, defaultUrl = "", className }: WebhookEndpointFormProps) {
  const uid = useId();
  const [url, setUrl] = useState(defaultUrl);
  const [desc, setDesc] = useState("");
  const [picked, setPicked] = useState<string[]>(["invoice.paid"]);
  const [touched, setTouched] = useState(false);
  const [eventsErr, setEventsErr] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [secret, setSecret] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [test, setTest] = useState<"idle" | "sending" | EndpointTestResult | "error">("idle");
  const urlRef = useRef<HTMLInputElement>(null);
  const eventsRef = useRef<HTMLFieldSetElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (secret) doneRef.current?.focus();
  }, [secret]);

  const err = touched ? urlError(url) : "";
  const all = groups.flatMap((g) => g.events.map((e) => e.id));
  const draft = (): EndpointDraft => ({ url: url.trim(), description: desc.trim(), events: picked });
  const toggle = (ids: string[], on: boolean) => {
    setEventsErr(false);
    setPicked((p) => (on ? [...new Set([...p, ...ids])] : p.filter((x) => !ids.includes(x))));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const ue = urlError(url);
    const ee = picked.length === 0;
    setEventsErr(ee);
    if (ue) return urlRef.current?.focus();
    if (ee) return eventsRef.current?.querySelector<HTMLElement>("button")?.focus();
    setBusy(true);
    setFormErr("");
    try {
      const r = onCreate ? await onCreate(draft()) : { secret: "whsec_9f2Kq7rT1xLm4Vb8" };
      setSecret(r.secret);
    } catch (x) {
      setFormErr(x instanceof Error ? x.message : "Couldn’t create the endpoint. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    if (!onTest) return;
    setTest("sending");
    try {
      setTest(await onTest(draft()));
    } catch {
      setTest("error");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(secret ?? "");
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setRevealed(true);
    }
  };

  const shell = cx("aui078 w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]", className);

  if (secret) {
    const ok = typeof test === "object" && test.status !== null && test.status < 300;
    return (
      <section className={shell} aria-labelledby={`${uid}-done`}>
        <style href="asta-aui078" precedence="asta">{CSS}</style>
        <div className="p-5 animate-[aui078-in_.45s_cubic-bezier(.16,1,.3,1)_both] sm:p-6">
          <span className="flex size-9 items-center justify-center rounded-full bg-brand text-on-brand">
            <Icon d="m4 8.5 2.5 2.5L12 5.5" />
          </span>
          <h2 id={`${uid}-done`} ref={doneRef} tabIndex={-1} className="mt-4 text-[17px] font-medium tracking-[-0.02em] text-ink outline-none">
            Endpoint added
          </h2>
          <p className="mt-1 break-all text-[13.5px] text-mute">
            {url.trim()} · {picked.length} {picked.length === 1 ? "event" : "events"}
          </p>
          <p className="mt-5 text-[13px] font-medium text-ink">Signing secret</p>
          <p className="mt-0.5 text-[12.5px] text-mute">Copy it now. You won’t see it again after you leave this screen.</p>
          <div className="mt-2 flex items-center gap-1 rounded-[9px] bg-paper-2 p-1 pl-3">
            <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">{revealed ? secret : `whsec_${"•".repeat(16)}`}</code>
            <button type="button" onClick={() => setRevealed((r) => !r)} className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50">
              {revealed ? "Hide" : "Reveal"}
            </button>
            <button type="button" onClick={copy} className="inline-flex h-8 items-center gap-1.5 rounded-[7px] bg-paper px-2.5 text-[12.5px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50">
              <Icon d={copied ? "m4 8.5 2.5 2.5L12 5.5" : "M5.5 5.5v-2h7v7h-2M3.5 5.5h7v7h-7z"} className="size-3.5" />
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {onTest && (
            <div className="mt-5 rounded-[10px] p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] text-ink-2">
                  Send <code className="font-mono text-[12.5px] text-ink">{picked[0]}</code> with sample data.
                </p>
                <button type="button" onClick={sendTest} disabled={test === "sending"} className={cx(BTN, "h-8 bg-paper-2 px-3 text-[13px] text-ink hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))]")}>
                  {test === "sending" ? SPIN : <Icon d="M2.5 8h9M8.5 4.5 12 8l-3.5 3.5" className="size-3.5" />}
                  {test === "sending" ? "Sending…" : test === "idle" ? "Send test event" : "Send again"}
                </button>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-mute empty:hidden" aria-live="polite">
                {typeof test === "object" && (
                  <>
                    <Icon d={ok ? "m4 8.5 2.5 2.5L12 5.5" : "M8 5v3.5M8 11h.01"} className={cx("size-3.5", ok ? "text-brand" : "text-ink")} />
                    <span className={ok ? "" : "text-ink"}>
                      {ok ? `Delivered. Your server answered ${test.status} in ${test.durationMs}ms.` : test.status === null ? "No answer within 10 seconds. Check that the URL is reachable." : `Your server answered ${test.status}. Return a 2xx to mark it delivered.`}
                    </span>
                  </>
                )}
                {test === "error" && <span className="text-ink">Couldn’t send the test. Try again.</span>}
              </p>
            </div>
          )}
          <div className="mt-6 flex justify-end">
            <button type="button" onClick={onClose} className={cx(BTN, "bg-ink text-paper")}>
              Done
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${uid}-t`} className={shell}>
      <style href="asta-aui078" precedence="asta">{CSS}</style>
      <div className="border-b border-line p-5 sm:px-6">
        <h2 id={`${uid}-t`} className="text-[16px] font-medium tracking-[-0.02em] text-ink">
          Add endpoint
        </h2>
        <p className="mt-1 text-[13px] text-mute">We send a signed POST to this URL each time a picked event happens.</p>
      </div>
      <div className="space-y-5 p-5 sm:px-6">
        <div>
          <label htmlFor={`${uid}-url`} className="text-[13px] font-medium text-ink">
            Endpoint URL
          </label>
          <input
            ref={urlRef}
            id={`${uid}-url`}
            type="url"
            name="url"
            inputMode="url"
            autoComplete="url"
            spellCheck={false}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onBlur={() => url && setTouched(true)}
            aria-invalid={!!err}
            aria-describedby={err ? `${uid}-ue` : undefined}
            placeholder="https://api.example.com/webhooks"
            className="mt-1.5 h-10 w-full rounded-[8px] bg-paper px-3 font-mono text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:text-[13.5px]"
          />
          {err && (
            <p id={`${uid}-ue`} className="mt-1.5 flex items-start gap-1.5 text-[12.5px] text-ink">
              <Icon d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" className="mt-px size-3.5" />
              {err}
            </p>
          )}
        </div>
        <div>
          <label htmlFor={`${uid}-d`} className="text-[13px] font-medium text-ink">
            Description <span className="font-normal text-mute">(optional)</span>
          </label>
          <input
            id={`${uid}-d`}
            name="description"
            autoComplete="off"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Billing sync for the finance dashboard"
            className="mt-1.5 h-10 w-full rounded-[8px] bg-paper px-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1.5px_var(--color-brand)] sm:text-[13.5px]"
          />
        </div>
        <fieldset ref={eventsRef} aria-describedby={eventsErr ? `${uid}-ee` : undefined}>
          <div className="flex items-center justify-between">
            <legend className="text-[13px] font-medium text-ink">Events</legend>
            <button type="button" onClick={() => toggle(all, picked.length !== all.length)} className="rounded-[6px] px-1.5 py-0.5 text-[12.5px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
              {picked.length === all.length ? "Clear all" : "Select all"}
            </button>
          </div>
          <div className="mt-2 max-h-[232px] overflow-y-auto overscroll-contain rounded-[10px] shadow-[inset_0_0_0_1px_var(--color-line)]">
            {groups.map((g) => {
              const ids = g.events.map((e) => e.id);
              const n = ids.filter((id) => picked.includes(id)).length;
              return (
                <div key={g.name} className="border-b border-line p-1.5 last:border-0">
                  <button type="button" role="checkbox" aria-checked={n === ids.length ? true : n ? "mixed" : false} onClick={() => toggle(ids, n !== ids.length)} className="flex w-full items-center gap-2.5 rounded-[7px] px-2 py-1.5 text-left outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
                    <Check checked={n === ids.length} mixed={n > 0 && n < ids.length} />
                    <span className="flex-1 font-mono text-[13px] font-medium text-ink">{g.name}.*</span>
                    <span className="text-[12px] tabular-nums text-mute">
                      {n}/{ids.length}
                    </span>
                  </button>
                  {g.events.map((ev) => {
                    const on = picked.includes(ev.id);
                    return (
                      <button key={ev.id} type="button" role="checkbox" aria-checked={on} onClick={() => toggle([ev.id], !on)} className="flex w-full items-center gap-2.5 rounded-[7px] py-1.5 pl-8 pr-2 text-left outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
                        <Check checked={on} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[12.5px] text-ink">{ev.id}</span>
                          <span className="block text-[12px] text-mute">{ev.description}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
          {eventsErr && (
            <p id={`${uid}-ee`} className="mt-1.5 flex items-center gap-1.5 text-[12.5px] text-ink">
              <Icon d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" className="size-3.5" />
              Pick at least one event to send.
            </p>
          )}
        </fieldset>
        {formErr && (
          <p role="alert" className="flex items-start gap-2 rounded-[9px] bg-paper-2 px-3 py-2.5 text-[13px] text-ink">
            <Icon d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" className="mt-px" />
            {formErr}
          </p>
        )}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-line p-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        <button type="button" onClick={onClose} className={cx(BTN, "text-ink-2 hover:bg-paper-2")}>
          Cancel
        </button>
        <button type="submit" disabled={busy} aria-busy={busy || undefined} className={cx(BTN, "bg-ink text-paper")}>
          {busy && SPIN}
          {busy ? "Adding endpoint…" : `Add endpoint · ${picked.length} ${picked.length === 1 ? "event" : "events"}`}
        </button>
      </div>
    </form>
  );
}

export default WebhookEndpointForm;
