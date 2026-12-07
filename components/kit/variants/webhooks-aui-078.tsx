"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui078-in { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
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
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("h-4 w-4 shrink-0", className)}>
      <path d={d} />
    </svg>
  );
}

function Check({ checked, mixed }: { checked: boolean; mixed?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] transition-[background-color,box-shadow] duration-150",
        checked || mixed
          ? "bg-ink text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_1px_2px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]"
          : "bg-paper shadow-[inset_0_1px_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
      )}
    >
      {mixed ? <span className="h-[1.5px] w-2 rounded bg-current" /> : checked && <Icon d="m4 8.5 2.5 2.5L12 5.5" className="h-3 w-3" />}
    </span>
  );
}

const FIELD =
  "h-10 w-full rounded-[8px] bg-paper px-3 text-[16px] text-ink outline-none shadow-[inset_0_1px_1px_color-mix(in_srgb,var(--color-ink)_4%,transparent),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] transition-[box-shadow] duration-150 placeholder:text-mute hover:shadow-[inset_0_1px_1px_color-mix(in_srgb,var(--color-ink)_4%,transparent),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] focus-visible:shadow-[0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] sm:text-[13.5px]";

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

  const shell = cx("aui078 w-full max-w-[500px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className);

  if (secret) {
    const ok = typeof test === "object" && test.status !== null && test.status < 300;
    return (
      <section className={shell} aria-labelledby={`${uid}-done`}>
        <style href="asta-aui078" precedence="asta">{CSS}</style>
        <div className="p-5 animate-[aui078-in_.45s_cubic-bezier(.16,1,.3,1)_both] sm:p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-on-brand shadow-[0_0_0_6px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]">
            <Icon d="m4 8.5 2.5 2.5L12 5.5" />
          </span>
          <h2 id={`${uid}-done`} ref={doneRef} tabIndex={-1} className="mt-5 text-balance text-[17px] font-medium tracking-[-0.02em] text-ink outline-none">
            Endpoint added
          </h2>
          <p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 text-[13px] text-mute">
            <span className="min-w-0 break-all font-mono text-[12px] text-ink-2">{url.trim()}</span>
            <span aria-hidden>·</span>
            <span className="whitespace-nowrap tabular-nums">
              {picked.length} {picked.length === 1 ? "event" : "events"}
            </span>
          </p>
          <p className="mt-6 text-[13px] font-medium text-ink">Signing secret</p>
          <p className="mt-0.5 text-[12.5px] text-mute">Copy it now. You won’t see it again after you leave this screen.</p>
          <div className="mt-2.5 flex items-center gap-1 rounded-[10px] bg-paper-2 p-1 pl-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-ink">{revealed ? secret : `whsec_${"•".repeat(16)}`}</code>
            <Button size="sm" variant="ghost" onClick={() => setRevealed((r) => !r)}>
              {revealed ? "Hide" : "Reveal"}
            </Button>
            <Button size="sm" variant="outline" onClick={copy} iconLeft={<Icon d={copied ? "m4 8.5 2.5 2.5L12 5.5" : "M5.5 5.5v-2h7v7h-2M3.5 5.5h7v7h-7z"} />}>
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          {onTest && (
            <div className="mt-5 rounded-[10px] bg-paper-2 p-3.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] text-ink-2">
                  Send <code className="font-mono text-[12px] text-ink">{picked[0]}</code> with sample data.
                </p>
                <Button size="sm" variant="outline" onClick={sendTest} loading={test === "sending"} iconLeft={<Icon d="M2.5 8h9M8.5 4.5 12 8l-3.5 3.5" />}>
                  {test === "idle" || test === "sending" ? "Send test event" : "Send again"}
                </Button>
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-mute empty:hidden" aria-live="polite">
                {typeof test === "object" && (
                  <>
                    <Icon d={ok ? "m4 8.5 2.5 2.5L12 5.5" : "M8 5v3.5M8 11h.01"} className={cx("h-3.5 w-3.5", ok ? "text-brand" : "text-ink")} />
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
            <Button onClick={onClose}>Done</Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${uid}-t`} className={shell}>
      <style href="asta-aui078" precedence="asta">{CSS}</style>
      <div className="flex items-start gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <Icon d="M6 5.5a2.5 2.5 0 1 1 3.6 2.2L11 10.5M4.5 13a2.5 2.5 0 1 1 1.2-4.7L7 6M11.5 13a2.5 2.5 0 1 1 0-5c-.3 0-.6 0-.9.1H6" />
        </span>
        <div className="min-w-0">
        <h2 id={`${uid}-t`} className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
          Add endpoint
        </h2>
        <p className="mt-0.5 text-pretty text-[13px] text-mute">We send a signed POST to this URL each time a picked event happens.</p>
        </div>
      </div>
      <div className="space-y-5 px-5 pb-5 pt-6 sm:px-6">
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
            className={cx("mt-1.5 font-mono sm:!text-[13px]", FIELD, "aria-invalid:shadow-[0_0_0_1.5px_var(--color-ink)]")}
          />
          {err && (
            <p id={`${uid}-ue`} className="mt-1.5 flex items-start gap-1.5 text-[12.5px] text-ink">
              <Icon d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" className="mt-px h-3.5 w-3.5" />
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
            className={cx("mt-1.5", FIELD)}
          />
        </div>
        <fieldset ref={eventsRef} aria-describedby={eventsErr ? `${uid}-ee` : undefined}>
          <div className="flex items-center justify-between">
            <legend className="text-[13px] font-medium text-ink">Events</legend>
            <button type="button" onClick={() => toggle(all, picked.length !== all.length)} className="rounded-[6px] px-1.5 py-0.5 text-[12.5px] font-medium text-brand outline-none transition-[background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50">
              {picked.length === all.length ? "Clear all" : "Select all"}
            </button>
          </div>
          <div className="mt-2 max-h-[240px] overflow-y-auto overscroll-contain rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {groups.map((g) => {
              const ids = g.events.map((e) => e.id);
              const n = ids.filter((id) => picked.includes(id)).length;
              return (
                <div key={g.name} className="py-0.5">
                  <button type="button" role="checkbox" aria-checked={n === ids.length ? true : n ? "mixed" : false} onClick={() => toggle(ids, n !== ids.length)} className="flex h-9 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50">
                    <Check checked={n === ids.length} mixed={n > 0 && n < ids.length} />
                    <span className="flex-1 font-mono text-[12.5px] font-medium text-ink">{g.name}.*</span>
                    <span className="text-[12px] tabular-nums text-mute">
                      {n}/{ids.length}
                    </span>
                  </button>
                  {g.events.map((ev) => {
                    const on = picked.includes(ev.id);
                    return (
                      <button key={ev.id} type="button" role="checkbox" aria-checked={on} onClick={() => toggle([ev.id], !on)} className="flex w-full items-center gap-2.5 rounded-[8px] py-2 pl-8 pr-2.5 text-left outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50">
                        <Check checked={on} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-mono text-[12px] text-ink">{ev.id}</span>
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
              <Icon d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" className="h-3.5 w-3.5" />
              Pick at least one event to send.
            </p>
          )}
        </fieldset>
        {formErr && (
          <p role="alert" className="flex items-start gap-2 rounded-[10px] bg-paper-2 px-3.5 py-3 text-[13px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <Icon d="M8 5v3.5M8 11h.01M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z" className="mt-px" />
            {formErr}
          </p>
        )}
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="hidden text-[12px] text-mute sm:block">
          <span className="tabular-nums text-ink-2">{picked.length}</span> of <span className="tabular-nums">{all.length}</span> events
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Add endpoint
          </Button>
        </div>
      </div>
    </form>
  );
}

export default WebhookEndpointForm;
