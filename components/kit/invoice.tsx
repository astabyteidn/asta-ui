"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes asta-invoice-in { from { opacity: 0; transform: translateY(4px) } }
@keyframes asta-invoice-draw { from { stroke-dashoffset: 1 } }
@keyframes asta-invoice-stamp { 0% { opacity: 0; transform: scale(1.7) rotate(12deg) } 45% { opacity: 1; transform: scale(.95) rotate(-1deg) } 70% { transform: scale(1.03) rotate(1deg) } 100% { transform: none } }
@keyframes asta-invoice-hit { 0%, 45% { transform: none } 58% { transform: translateY(2px) scale(.998) } 100% { transform: none } }
@keyframes asta-invoice-pop { 0% { transform: scale(.6); opacity: 0 } 60% { transform: scale(1.08) } 100% { transform: none; opacity: 1 } }
@media (prefers-reduced-motion: reduce) { .asta-invoice-a { animation: none !important } }`;

export type InvoiceStatus = "draft" | "due" | "overdue" | "paid";

export interface InvoiceLine {
  description: string;
  /** A muted second line, e.g. the period it covers. */
  detail?: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceParty {
  name: string;
  /** Address, email, tax id: one per line. */
  lines: string[];
}

export interface InvoiceProps {
  number: string;
  /** Already formatted dates, e.g. "Nov 1, 2026". */
  issued: string;
  due: string;
  from: InvoiceParty;
  to: InvoiceParty;
  items: InvoiceLine[];
  /** e.g. 0.11 for 11%. */
  taxRate?: number;
  /** An amount taken off before tax. */
  discount?: number;
  currency?: string;
  locale?: string;
  status?: InvoiceStatus;
  notes?: ReactNode;
  /** Logo or wordmark at the top left. */
  brand?: ReactNode;
  /** Shows Pay. Resolve to mark it paid, throw to stay due. */
  onPay?: () => Promise<void> | void;
  /** Shows Download. */
  onDownload?: () => void;
  className?: string;
}

const STATUS: Record<InvoiceStatus, { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_16%,transparent)]" },
  due: { label: "Due", cls: "bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] text-ink" },
  overdue: { label: "Overdue", cls: "text-ink shadow-[inset_0_0_0_1.5px_var(--color-ink)]" },
  paid: { label: "Paid", cls: "bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-brand" },
};

/**
 * An invoice: who it's from and to, line items, tax and the total. Pay shows a pending state, then the status
 * turns to Paid, the amount due drops to zero and a stamp lands on the page. Wrap it in nothing: it sets its own
 * container, so line items stack when the card is narrow, not the window.
 */
export function Invoice({ number, issued, due, from, to, items, taxRate = 0, discount = 0, currency = "USD", locale = "en-US", status = "due", notes, brand, onPay, onDownload, className }: InvoiceProps) {
  const [state, setState] = useState<InvoiceStatus>(status);
  const [paying, setPaying] = useState(false);
  const [paidOn, setPaidOn] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const errorEl = useRef<HTMLParagraphElement>(null);
  // A failed payment moves focus to the message, so keyboard and screen reader users hear it.
  useEffect(() => {
    if (error) errorEl.current?.focus();
  }, [error]);
  // One formatter per locale and currency. Building one per call cost ~70ms on a throttled phone.
  const money = useMemo(() => {
    const f = new Intl.NumberFormat(locale, { style: "currency", currency });
    return (n: number) => f.format(n);
  }, [locale, currency]);

  const subtotal = items.reduce((a, it) => a + it.quantity * it.unitPrice, 0);
  const taxed = Math.max(0, subtotal - discount);
  const tax = Math.round(taxed * taxRate * 100) / 100;
  const total = taxed + tax;
  const paid = state === "paid";
  const s = STATUS[state];

  const pay = async () => {
    if (!onPay || paying) return;
    setPaying(true);
    setError(null);
    try {
      await onPay();
      setPaidOn(new Date().toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" }));
      setState("paid");
    } catch (e) {
      const why = e instanceof Error && e.message ? ` ${e.message.replace(/\.?$/, ".")}` : "";
      setError(`The payment didn't go through.${why} Check your payment details and try again.`);
    } finally {
      setPaying(false);
    }
  };

  return (
    <article
      aria-label={`Invoice ${number}`}
      className={cx("@container w-full rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_18px_44px_-20px_rgb(0_0_0/0.28)]", paidOn && "asta-invoice-a animate-[asta-invoice-hit_.55s_cubic-bezier(.16,1,.3,1)]", className)}
    >
      <style href="asta-invoice" precedence="asta">{KEYFRAMES}</style>
      <div className="flex flex-col gap-7 p-5 @min-[560px]:p-8">
        {/* Head */}
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">{brand ?? <p className="text-[17px] font-semibold tracking-[-0.03em]">{from.name}</p>}</div>
          <div className="flex flex-col items-end gap-1.5 text-right">
            <div className="flex items-center gap-2">
              <h2 className="text-[20px] font-medium tracking-[-0.03em]">Invoice</h2>
              <span key={state} className={cx("asta-invoice-a inline-flex h-6 animate-[asta-invoice-pop_.45s_cubic-bezier(.16,1,.3,1)_both] items-center gap-1 rounded-md px-2 text-[11.5px] font-medium", s.cls)}>
                {paid ? (
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} className="asta-invoice-a animate-[asta-invoice-draw_.5s_cubic-bezier(.16,1,.3,1)_.15s_both]" />
                  </svg>
                ) : state === "overdue" ? (
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" aria-hidden>
                    <path d="M12 7.5v5" />
                    <path d="M12 16h.01" />
                  </svg>
                ) : null}
                {s.label}
              </span>
            </div>
            <p className="text-[13px] tabular-nums text-mute">{number}</p>
          </div>
        </header>

        {/* Parties and dates */}
        <div className="grid gap-5 text-[13px] @min-[560px]:grid-cols-[1fr_1fr_auto] @min-[560px]:gap-8">
          {[
            ["Billed to", to],
            ["From", from],
          ].map(([title, p]) => {
            const party = p as InvoiceParty;
            return (
              <div key={title as string} className="min-w-0">
                <p className="text-[12.5px] text-mute">{title as string}</p>
                <p className="mt-1 text-[14px] font-medium">{party.name}</p>
                {party.lines.map((l) => (
                  <p key={l} className="text-mute">
                    {l}
                  </p>
                ))}
              </div>
            );
          })}
          <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 @min-[560px]:grid-cols-1 @min-[560px]:text-right">
            <div>
              <dt className="text-[12.5px] text-mute">Issued</dt>
              <dd className="mt-0.5">{issued}</dd>
            </div>
            <div>
              <dt className="text-[12.5px] text-mute">{paid ? "Paid" : "Due"}</dt>
              <dd key={paid ? "p" : "d"} className={cx("mt-0.5", paid && "asta-invoice-a animate-[asta-invoice-in_.4s_cubic-bezier(.16,1,.3,1)_both] text-brand")}>
                {paid ? (paidOn ?? due) : due}
              </dd>
            </div>
          </dl>
        </div>

        {/* Line items */}
        <div>
          <div className="hidden grid-cols-[1fr_56px_96px_104px] gap-4 pb-2.5 text-[12.5px] text-mute @min-[560px]:grid" aria-hidden>
            <span>Item</span>
            <span className="text-right">Qty</span>
            <span className="text-right">Price</span>
            <span className="text-right">Amount</span>
          </div>
          <ul className="flex flex-col">
            {items.map((it, i) => (
              <li
                key={it.description + i}
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 py-3 text-[14px] shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] @min-[560px]:grid-cols-[1fr_56px_96px_104px] @min-[560px]:items-center"
              >
                <div className="min-w-0">
                  <p className="font-medium">{it.description}</p>
                  {it.detail && <p className="text-[12.5px] text-mute">{it.detail}</p>}
                  <p className="text-[12px] tabular-nums text-mute @min-[560px]:hidden">
                    {it.quantity} × {money(it.unitPrice)}
                  </p>
                </div>
                <span className="hidden text-right tabular-nums text-ink-2 @min-[560px]:block">{it.quantity}</span>
                <span className="hidden text-right tabular-nums text-ink-2 @min-[560px]:block">{money(it.unitPrice)}</span>
                <span className="text-right font-medium tabular-nums">{money(it.quantity * it.unitPrice)}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Totals, with room on the left for the stamp */}
        <div className="flex flex-col items-center gap-6 @min-[560px]:flex-row @min-[560px]:justify-between">
          {paid ? (
            <div aria-hidden className="asta-invoice-a ml-2 shrink-0 -rotate-[8deg] animate-[asta-invoice-stamp_.55s_cubic-bezier(.16,1,.3,1)_both] rounded-[14px] px-6 py-3 text-center text-brand shadow-[inset_0_0_0_2.5px_var(--color-brand),inset_0_0_0_4.5px_var(--color-paper),inset_0_0_0_5.5px_color-mix(in_srgb,var(--color-brand)_55%,transparent)] @min-[560px]:ml-8">
              <span className="block text-[30px] font-semibold leading-none tracking-[-0.04em]">Paid</span>
              <span className="mt-1.5 block text-[12.5px] font-medium tabular-nums">{paidOn ?? due}</span>
            </div>
          ) : (
            <span />
          )}
          <dl className="flex w-full max-w-[300px] flex-col gap-1.5 text-[13.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-mute">Subtotal</dt>
              <dd className="tabular-nums">{money(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-mute">Discount</dt>
                <dd className="tabular-nums">−{money(discount)}</dd>
              </div>
            )}
            {taxRate > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-mute">Tax ({Math.round(taxRate * 1000) / 10}%)</dt>
                <dd className="tabular-nums">{money(tax)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-mute">Total</dt>
              <dd className="tabular-nums">{money(total)}</dd>
            </div>
            <div className="mt-2 flex items-baseline justify-between gap-4 pt-3 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
              <dt className="font-medium">Amount due</dt>
              <dd key={paid ? "p" : "d"} className={cx("text-[24px] font-medium leading-none tracking-[-0.03em] tabular-nums", paid && "asta-invoice-a animate-[asta-invoice-in_.4s_cubic-bezier(.16,1,.3,1)_both] text-brand")}>
                {money(paid ? 0 : total)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Footer */}
        {(notes || onPay || onDownload) && (
          <footer className="flex flex-col gap-4 @min-[560px]:flex-row @min-[560px]:items-end @min-[560px]:justify-between">
            {notes ? <div className="max-w-[360px] text-[12.5px] leading-relaxed text-mute">{notes}</div> : <span />}
            <div className="flex flex-wrap gap-2 @max-[559px]:[&>*]:flex-1">
              {onDownload && (
                <Button variant="outline" size="sm" onClick={onDownload}>
                  Download PDF
                </Button>
              )}
              {onPay && !paid && state !== "draft" && (
                <Button variant="accent" size="sm" loading={paying} onClick={pay}>
                  Pay {money(total)}
                </Button>
              )}
            </div>
          </footer>
        )}
        {error && !paid && (
          <p ref={errorEl} role="alert" tabIndex={-1} className="-mt-3 flex items-start gap-1.5 text-[12.5px] font-medium text-ink outline-none @min-[560px]:justify-end">
            <svg viewBox="0 0 24 24" className="mt-px h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M10.27 4.5A2 2 0 0 1 13.73 4.5L21.24 17.5A2 2 0 0 1 19.51 20.5L4.49 20.5A2 2 0 0 1 2.76 17.5Z" />
              <path d="M12 9.5v4" />
              <path d="M12 16.75h.01" />
            </svg>
            {error}
          </p>
        )}
        <p className="sr-only" aria-live="polite">
          {paid && paidOn ? `Invoice ${number} paid on ${paidOn}.` : ""}
        </p>
      </div>
    </article>
  );
}

export default Invoice;
