"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui228-row { from { opacity: 0; transform: translateY(-4px) } }
@keyframes aui228-in { from { opacity: 0; transform: translateY(6px) } }
@media (prefers-reduced-motion: reduce) { .aui228, .aui228 * { animation: none !important; transition: none !important } }`;

export interface DraftLine {
  id: string;
  description: string;
  quantity: number;
  /** Price per unit. */
  price: number;
}

export interface DraftInvoice {
  number: string;
  client: string;
  email: string;
  /** Days until it is due. */
  dueDays: number;
  lines: DraftLine[];
  tax: boolean;
  subtotal: number;
  total: number;
}

export interface InvoiceEditorProps {
  /** Shown at the top, e.g. "INV-2026-0143". */
  number?: string;
  defaultClient?: string;
  defaultEmail?: string;
  defaultLines?: DraftLine[];
  /** e.g. 0.11. The toggle adds it on top. */
  taxRate?: number;
  taxLabel?: string;
  defaultTax?: boolean;
  currency?: string;
  locale?: string;
  /** Resolve once it is sent, reject to show an error. */
  onSend?: (invoice: DraftInvoice) => Promise<void> | void;
  /** Shows Save draft. */
  onSaveDraft?: (invoice: DraftInvoice) => Promise<void> | void;
  className?: string;
}

type Row = { id: string; description: string; quantity: string; price: string };

let seq = 0;
const newId = () => `l${Date.now().toString(36)}${(seq++).toString(36)}`;
const digits = (s: string) => s.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 12);

const FIELD =
  "h-10 w-full min-w-0 rounded-[8px] bg-paper px-2.5 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] transition-[box-shadow] duration-150 placeholder:text-mute focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_20%,transparent)] aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)] sm:h-9 sm:text-[13.5px]";
const LABEL = "text-[12px] font-medium text-ink-2";

/**
 * An invoice you write before it is sent: who it is for, lines you add and remove, a tax toggle and totals
 * that update as you type. Money fields group digits, errors show after you leave a field or press Send,
 * and a failed send moves focus to the first problem.
 */
export function InvoiceEditor({
  number = "INV-2026-0143",
  defaultClient = "",
  defaultEmail = "",
  defaultLines = [{ id: "l1", description: "", quantity: 1, price: 0 }],
  taxRate = 0.11,
  taxLabel = "VAT 11%",
  defaultTax = true,
  currency = "IDR",
  locale = "id-ID",
  onSend,
  onSaveDraft,
  className,
}: InvoiceEditorProps) {
  const uid = useId();
  const [client, setClient] = useState(defaultClient);
  const [email, setEmail] = useState(defaultEmail);
  const [due, setDue] = useState(14);
  const [rows, setRows] = useState<Row[]>(() => defaultLines.map((l) => ({ id: l.id, description: l.description, quantity: String(l.quantity || ""), price: l.price ? String(l.price) : "" })));
  const [tax, setTax] = useState(defaultTax);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"edit" | "sending" | "sent" | "error">("edit");
  const [draft, setDraft] = useState<"idle" | "saving" | "saved">("idle");
  const focusNew = useRef<string | null>(null);
  useEffect(() => {
    const id = focusNew.current;
    if (!id) return;
    focusNew.current = null;
    document.getElementById(`${uid}-${id}-d`)?.focus();
  }, [rows, uid]);

  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: currency === "IDR" ? 0 : 2 }).format(n);
  const group = (s: string) => (s ? Number(s).toLocaleString(locale) : "");
  const lineTotal = (r: Row) => (Number(r.quantity) || 0) * (Number(r.price) || 0);
  const subtotal = rows.reduce((a, r) => a + lineTotal(r), 0);
  const taxAmt = tax ? Math.round(subtotal * taxRate) : 0;
  const total = subtotal + taxAmt;

  // Every problem, keyed by field id, in the order the fields appear.
  const errors: [string, string][] = [];
  if (!client.trim()) errors.push([`${uid}-client`, "Enter who the invoice is for"]);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push([`${uid}-email`, email ? "Enter an email like finance@company.co.id" : "Enter the email to send it to"]);
  rows.forEach((r) => {
    if (!r.description.trim()) errors.push([`${uid}-${r.id}-d`, "Describe the work or item"]);
    if (!(Number(r.quantity) > 0)) errors.push([`${uid}-${r.id}-q`, "Enter 1 or more"]);
    if (!(Number(r.price) > 0)) errors.push([`${uid}-${r.id}-p`, "Enter a price"]);
  });
  const err = (id: string) => (tried || touched[id] ? errors.find((e) => e[0] === id)?.[1] : undefined);
  const blur = (id: string) => () => setTouched((t) => ({ ...t, [id]: true }));

  const snapshot = (): DraftInvoice => ({
    number,
    client: client.trim(),
    email: email.trim(),
    dueDays: due,
    lines: rows.map((r) => ({ id: r.id, description: r.description.trim(), quantity: Number(r.quantity) || 0, price: Number(r.price) || 0 })),
    tax,
    subtotal,
    total,
  });

  const patch = (id: string, p: Partial<Row>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));
    setDraft("idle");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (errors.length) {
      document.getElementById(errors[0][0])?.focus();
      return;
    }
    setState("sending");
    try {
      await onSend?.(snapshot());
      setState("sent");
    } catch {
      setState("error");
    }
  };

  const msg = (id: string) => {
    const m = err(id);
    return m ? (
      <p id={`${id}-e`} className="mt-1 flex items-center gap-1 text-[12px] font-medium text-ink">
        <span aria-hidden>!</span> {m}
      </p>
    ) : null;
  };
  const field = (id: string) => ({ id, "aria-invalid": !!err(id) || undefined, "aria-describedby": err(id) ? `${id}-e` : undefined, onBlur: blur(id) });

  if (state === "sent")
    return (
      <div className={cx("aui228 flex w-full max-w-[720px] animate-[aui228-in_.4s_cubic-bezier(.16,1,.3,1)_both] flex-col items-center gap-3 rounded-[14px] bg-paper px-6 py-14 text-center shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
        <style href="asta-aui228" precedence="asta">{KEYFRAMES}</style>
        <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-on-brand shadow-[0_0_0_5px_color-mix(in_srgb,var(--color-brand)_12%,transparent),inset_0_1px_0_rgb(255_255_255/0.25)]">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 12 20 4l-5 16-3.5-6.5Z" />
          </svg>
        </span>
        <p role="status" className="mt-1 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">
          {number} sent to {email}
        </p>
        <p className="text-pretty text-[13px] text-mute tabular-nums">
          {money(total)}, due in {due} days. We email a reminder the day before.
        </p>
        <Button variant="outline" size="sm" className="mt-3" onClick={() => setState("edit")}>
          Edit and send again
        </Button>
      </div>
    );

  const busy = state === "sending";

  return (
    <form noValidate onSubmit={submit} aria-busy={busy || undefined} className={cx("aui228 w-full max-w-[720px] rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui228" precedence="asta">{KEYFRAMES}</style>
      <fieldset disabled={busy} className="contents">
        <div className="flex flex-wrap items-start justify-between gap-2 px-5 pt-5 sm:px-6 sm:pt-6">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em]">New invoice</p>
            <p className="mt-0.5 font-mono text-[12px] text-mute">{number}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-mute" />
            Draft
          </span>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px] sm:px-6">
          <div>
            <label htmlFor={`${uid}-client`} className={LABEL}>
              Bill to
            </label>
            <input {...field(`${uid}-client`)} name="client" autoComplete="organization" placeholder="PT Sinar Kopi Nusantara" value={client} onChange={(e) => setClient(e.target.value)} className={cx(FIELD, "mt-1.5")} />
            {msg(`${uid}-client`)}
          </div>
          <div>
            <label htmlFor={`${uid}-email`} className={LABEL}>
              Send to email
            </label>
            <input {...field(`${uid}-email`)} name="email" type="email" inputMode="email" autoComplete="email" placeholder="finance@sinarkopi.co.id" value={email} onChange={(e) => setEmail(e.target.value)} className={cx(FIELD, "mt-1.5")} />
            {msg(`${uid}-email`)}
          </div>
          <div>
            <label htmlFor={`${uid}-due`} className={LABEL}>
              Due in
            </label>
            <select id={`${uid}-due`} name="due" value={due} onChange={(e) => setDue(Number(e.target.value))} className={cx(FIELD, "mt-1.5")}>
              {[7, 14, 30, 45].map((d) => (
                <option key={d} value={d}>
                  {d} days
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mx-5 rounded-[10px] bg-paper-2 px-3 pb-2 pt-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:mx-6 sm:px-4">
          <div aria-hidden className="hidden grid-cols-[minmax(0,1fr)_72px_132px_112px_36px] gap-2 border-b border-line pb-2 text-[12px] text-mute sm:grid">
            <span>Item</span>
            <span>Qty</span>
            <span>Price</span>
            <span className="text-right">Amount</span>
            <span />
          </div>
          <ul className="flex flex-col">
            {rows.map((r, i) => {
              const d = `${uid}-${r.id}-d`;
              const q = `${uid}-${r.id}-q`;
              const p = `${uid}-${r.id}-p`;
              return (
                <li key={r.id} className="grid animate-[aui228-row_.3s_cubic-bezier(.16,1,.3,1)_both] grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-2 gap-y-2 border-b border-line py-3 sm:grid-cols-[minmax(0,1fr)_72px_132px_112px_36px] sm:items-start">
                  <div className="col-span-2 sm:col-span-1">
                    <label htmlFor={d} className={cx(LABEL, "sm:sr-only")}>
                      Item {i + 1}
                    </label>
                    <input {...field(d)} name={`line-${i}-description`} autoComplete="off" placeholder="Landing page design" value={r.description} onChange={(e) => patch(r.id, { description: e.target.value })} className={cx(FIELD, "mt-1.5 sm:mt-0")} />
                    {msg(d)}
                  </div>
                  <div>
                    <label htmlFor={q} className={cx(LABEL, "sm:sr-only")}>
                      Quantity
                    </label>
                    <input {...field(q)} name={`line-${i}-quantity`} inputMode="numeric" autoComplete="off" placeholder="1" value={r.quantity} onChange={(e) => patch(r.id, { quantity: digits(e.target.value).slice(0, 5) })} className={cx(FIELD, "mt-1.5 tabular-nums sm:mt-0")} />
                    {msg(q)}
                  </div>
                  <div>
                    <label htmlFor={p} className={cx(LABEL, "sm:sr-only")}>
                      Price per unit
                    </label>
                    <input {...field(p)} name={`line-${i}-price`} inputMode="numeric" autoComplete="off" placeholder="2.500.000" value={group(r.price)} onChange={(e) => patch(r.id, { price: digits(e.target.value) })} className={cx(FIELD, "mt-1.5 tabular-nums sm:mt-0")} />
                    {msg(p)}
                  </div>
                  <p className="flex h-10 items-center whitespace-nowrap text-[13.5px] tabular-nums text-ink-2 sm:h-9 sm:justify-end">
                    <span className="mr-1 text-mute sm:hidden">Amount</span>
                    {money(lineTotal(r))}
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      aria-label={`Remove item ${i + 1}`}
                      disabled={rows.length === 1}
                      onClick={() => {
                        setRows((rs) => rs.filter((x) => x.id !== r.id));
                        setDraft("idle");
                      }}
                      className="grid h-10 w-10 place-items-center rounded-md text-mute outline-none transition-[background-color,color,opacity,transform] duration-150 hover:bg-paper hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-30 sm:h-9 sm:w-9"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5" />
                      </svg>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            disabled={rows.length >= 12}
            onClick={() => {
              const id = newId();
              focusNew.current = id;
              setRows((rs) => [...rs, { id, description: "", quantity: "1", price: "" }]);
            }}
            className="mt-1 inline-flex h-9 items-center gap-1.5 rounded-[7px] px-2 text-[13px] font-medium text-ink outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
              <path d="M12 4v16" />
              <path d="M4 12h16" />
            </svg>
            Add item
          </button>
        </div>

        <div className="flex flex-col gap-5 px-5 py-6 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              role="switch"
              aria-checked={tax}
              aria-labelledby={`${uid}-tax`}
              onClick={() => setTax((t) => !t)}
              className={cx("relative h-6 w-10 shrink-0 rounded-full outline-none transition-[background-color] duration-200 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper", tax ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_18%,var(--color-paper))]")}
            >
              <span className={cx("absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-paper shadow-[0_1px_2px_color-mix(in_srgb,var(--color-ink)_25%,transparent)] transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)]", tax && "translate-x-4")} />
            </button>
            <span id={`${uid}-tax`} className="text-[13px] text-ink-2">
              Add {taxLabel}
            </span>
          </div>
          <dl className="flex min-w-[220px] flex-col gap-1.5 text-[13px]">
            <div className="flex justify-between gap-6">
              <dt className="text-mute">Subtotal</dt>
              <dd className="whitespace-nowrap tabular-nums text-ink-2">{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-mute">{taxLabel}</dt>
              <dd className="whitespace-nowrap tabular-nums text-ink-2">{tax ? money(taxAmt) : "Not added"}</dd>
            </div>
            <div className="flex justify-between gap-6 mt-1 items-baseline border-t border-line pt-3 font-medium">
              <dt className="text-[13px]">Total</dt>
              <dd className="whitespace-nowrap text-[22px] tracking-[-0.03em] tabular-nums leading-none" aria-live="polite">
                {money(total)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <p className="text-[12.5px] text-ink-2" aria-live="polite">
            {state === "error"
              ? "It didn't send. Check your connection and press Send again."
              : tried && errors.length
                ? `Fix ${errors.length} ${errors.length === 1 ? "field" : "fields"} to send.`
                : draft === "saved"
                  ? "Draft saved."
                  : ""}
          </p>
          <div className="flex gap-2">
            {onSaveDraft && (
              <Button
                variant="outline"
                className="flex-1 sm:flex-none"
                loading={draft === "saving"}
                onClick={async () => {
                  setDraft("saving");
                  try {
                    await onSaveDraft(snapshot());
                    setDraft("saved");
                  } catch {
                    setDraft("idle");
                  }
                }}
              >
                Save draft
              </Button>
            )}
            <Button type="submit" variant="solid" className="flex-1 tabular-nums sm:flex-none" loading={busy}>
              Send {money(total)}
            </Button>
          </div>
        </div>
      </fieldset>
    </form>
  );
}

export default InvoiceEditor;
