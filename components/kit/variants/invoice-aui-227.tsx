"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const KEYFRAMES = `@keyframes aui227-in { from { opacity: 0; transform: translateY(10px) scale(.98) } }
@keyframes aui227-tick { from { opacity: 0; transform: scale(.9) rotate(-8deg) } }
@keyframes aui227-pulse { 50% { opacity: .45 } }
@media (prefers-reduced-motion: reduce) { .aui227, .aui227 * { animation: none !important; transition: none !important } }`;

export type ReceiptStatus = "paid" | "pending" | "refunded";

export interface ReceiptLine {
  label: string;
  /** A muted second line, e.g. the period. */
  detail?: string;
  amount: number;
}

export interface PaymentReceiptProps {
  status?: ReceiptStatus;
  /** Who was paid. */
  merchant?: string;
  /** Logo next to the merchant name. */
  logo?: ReactNode;
  lines?: ReceiptLine[];
  /** e.g. 0.11 for 11% VAT. Added on top of the lines. */
  taxRate?: number;
  taxLabel?: string;
  /** Already formatted, e.g. "5 Dec 2026, 14:32 WIB". */
  paidAt?: string;
  /** e.g. "BCA virtual account". */
  method?: string;
  /** Last digits of the account or card. */
  last4?: string;
  /** Transaction id, with a copy button. */
  reference?: string;
  currency?: string;
  locale?: string;
  /** Shows Download PDF. Resolve when the file is ready, reject to show an error. */
  onDownload?: () => Promise<void> | void;
  /** Shows Email receipt. Resolve once it is sent. */
  onEmail?: () => Promise<void> | void;
  /** Where the email goes, shown after it is sent. */
  email?: string;
  /** Shows a placeholder in the final layout. */
  loading?: boolean;
  className?: string;
}

const HEAD: Record<ReceiptStatus, string> = { paid: "Payment received", pending: "Waiting for payment", refunded: "Payment refunded" };

const DEFAULT_LINES: ReceiptLine[] = [
  { label: "Astabyte Pro", detail: "Monthly, 8 seats", amount: 1_240_000 },
  { label: "Extra storage", detail: "100 GB", amount: 150_000 },
];

/**
 * A narrow receipt for a payment that already happened: the status in words and an icon, the amount large,
 * how it was paid, a copyable reference and the lines it covered. A torn edge marks it as a receipt rather
 * than a bill. Download and email have their own busy, done and failed states.
 */
const Check = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m4 12 5.5 5.5L20 7" />
  </svg>
);
const Down = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3.5V15" />
    <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />
    <path d="M5 20.5h14" />
  </svg>
);

export function PaymentReceipt({
  status = "paid",
  merchant = "Astabyte",
  logo,
  lines = DEFAULT_LINES,
  taxRate = 0.11,
  taxLabel = "VAT 11%",
  paidAt = "5 Dec 2026, 14:32 WIB",
  method = "BCA virtual account",
  last4 = "4821",
  reference = "TRX-26120514-8F3KQ",
  currency = "IDR",
  locale = "id-ID",
  onDownload,
  onEmail,
  email,
  loading,
  className,
}: PaymentReceiptProps) {
  const money = (n: number) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: currency === "IDR" ? 0 : 2 }).format(n);
  const sub = lines.reduce((a, l) => a + l.amount, 0);
  const tax = Math.round(sub * taxRate);
  const total = sub + tax;
  const [copied, setCopied] = useState(false);
  const [dl, setDl] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [mail, setMail] = useState<"idle" | "busy" | "done" | "error">("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const run = async (fn: (() => Promise<void> | void) | undefined, set: (s: "idle" | "busy" | "done" | "error") => void) => {
    set("busy");
    try {
      await fn?.();
      set("done");
      timers.current.push(setTimeout(() => set("idle"), 2400));
    } catch {
      set("error");
    }
  };

  const copy = () => {
    navigator.clipboard?.writeText(reference).catch(() => {});
    setCopied(true);
    timers.current.push(setTimeout(() => setCopied(false), 1600));
  };

  const sk = "rounded bg-paper-2 animate-[aui227-pulse_1.4s_ease-in-out_infinite]";

  return (
    // The shadow lives on a wrapper as a drop-shadow filter, so it follows the torn edge the mask cuts.
    <div className={cx("aui227 w-full max-w-[380px] animate-[aui227-in_.5s_cubic-bezier(.16,1,.3,1)_both] [filter:drop-shadow(0_14px_22px_color-mix(in_srgb,var(--color-ink)_14%,transparent))_drop-shadow(0_1px_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent))]", className)}>
    <article
      aria-label={`Receipt ${reference}`}
      aria-busy={loading || undefined}
      className={cx(
        "relative w-full rounded-t-[14px] bg-paper pb-2 text-ink shadow-[inset_0_1px_0_var(--color-highlight),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]",
        // A torn bottom edge, cut with a repeating mask (alpha only).
        "[mask:linear-gradient(#000_0_0)_top/100%_calc(100%-8px)_no-repeat,radial-gradient(circle_at_50%_100%,transparent_5px,#000_5.5px)_bottom/14px_8px_repeat-x]",
      )}
    >
      <style href="asta-aui227" precedence="asta">{KEYFRAMES}</style>
      <div className="flex flex-col items-center px-6 pb-5 pt-7 text-center">
        {loading ? (
          <span className={cx(sk, "h-11 w-11 rounded-full")} />
        ) : (
          <span
            className={cx(
              "grid h-11 w-11 animate-[aui227-tick_.5s_.15s_cubic-bezier(.16,1,.3,1)_both] place-items-center rounded-full",
              status === "paid" ? "bg-brand text-on-brand shadow-[0_0_0_5px_color-mix(in_srgb,var(--color-brand)_12%,transparent),inset_0_1px_0_rgb(255_255_255/0.25)]" : "bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]",
            )}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={status === "paid" ? 2.2 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {status === "paid" ? <path d="m6 12.5 4 4 8-9" /> : status === "pending" ? <path d="M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" /> : <path d="M9 7 5 11l4 4M5 11h9a5 5 0 0 1 0 10h-2" />}
            </svg>
          </span>
        )}
        <p className="mt-4 text-[13px] font-medium text-ink-2">{loading ? <span className={cx(sk, "inline-block h-3.5 w-32 align-middle")} /> : HEAD[status]}</p>
        <p className={cx("mt-1.5 whitespace-nowrap text-[32px] font-medium leading-none tracking-[-0.035em] tabular-nums", status === "refunded" && "text-ink-2 line-through decoration-[1.5px]")}>
          {loading ? <span className={cx(sk, "inline-block h-8 w-44 align-middle")} /> : money(total)}
        </p>
        <p className="mt-2 text-[12px] text-mute tabular-nums">{loading ? <span className={cx(sk, "inline-block h-3 w-36 align-middle")} /> : `${status === "pending" ? "Started" : "Paid"} ${paidAt}`}</p>
      </div>

      {/* A dashed tear line between the headline and the details. */}
      <div aria-hidden className="mx-5 h-px bg-[image:repeating-linear-gradient(90deg,color-mix(in_srgb,var(--color-ink)_22%,transparent)_0_6px,transparent_6px_11px)]" />

      <dl className="mx-5 mt-5 flex flex-col gap-2.5 rounded-[10px] bg-paper-2 px-4 py-3.5 text-[13px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-mute">Paid to</dt>
          <dd className="flex items-center gap-1.5 font-medium">
            {logo}
            {merchant}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-mute">Method</dt>
          <dd className="text-right">
            {method}
            {last4 && <span className="tabular-nums text-mute"> ·· {last4}</span>}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-mute">Reference</dt>
          <dd className="flex min-w-0 items-center gap-1">
            <span className="truncate font-mono text-[12px]">{reference}</span>
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? "Reference copied" : "Copy reference"}
              className="relative grid h-7 w-7 shrink-0 place-items-center rounded-md text-mute outline-none transition-[background-color,color,transform] duration-150 hover:bg-paper hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {copied ? <path d="m5.5 12.5 4 4 9-9.5" /> : <path d="M9 9h10v10H9ZM15 9V5H5v10h4" />}
              </svg>
            </button>
          </dd>
        </div>
      </dl>

      <ul className="mx-6 mt-5 flex flex-col gap-2.5 text-[13px]">
        {lines.map((l) => (
          <li key={l.label} className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate">{l.label}</p>
              {l.detail && <p className="truncate text-[12px] text-mute">{l.detail}</p>}
            </div>
            <span className="shrink-0 whitespace-nowrap tabular-nums text-ink-2">{money(l.amount)}</span>
          </li>
        ))}
        {taxRate > 0 && (
          <li className="flex justify-between gap-3 text-ink-2">
            <span>{taxLabel}</span>
            <span className="whitespace-nowrap tabular-nums">{money(tax)}</span>
          </li>
        )}
        <li className="flex justify-between gap-3 mt-1 border-t border-line pt-3 text-[15px] font-medium tracking-[-0.01em]">
          <span>{status === "refunded" ? "Refunded" : "Total"}</span>
          <span className="whitespace-nowrap tabular-nums">{money(total)}</span>
        </li>
      </ul>

      {(onDownload || onEmail) && (
        <div className="flex flex-col gap-2 px-6 pb-5 pt-6">
          <div className="flex gap-2">
            {onDownload && (
              <Button
                variant="solid"
                className="flex-1"
                disabled={loading}
                loading={dl === "busy"}
                onClick={() => run(onDownload, setDl)}
                iconLeft={dl === "done" ? <Check /> : <Down />}
              >
                {dl === "done" ? "PDF downloaded" : "Download PDF"}
              </Button>
            )}
            {onEmail && (
              <Button variant="outline" className="flex-1" disabled={loading} loading={mail === "busy"} onClick={() => run(onEmail, setMail)} iconLeft={mail === "done" ? <Check /> : undefined}>
                {mail === "done" ? "Sent" : "Email receipt"}
              </Button>
            )}
          </div>
          <p className="min-h-[18px] text-center text-[12px] text-ink-2" aria-live="polite">
            {copied
              ? "Reference copied."
              : mail === "done" && email
                ? `Sent to ${email}.`
                : dl === "error"
                  ? "The PDF didn't download. Check your connection and try again."
                  : mail === "error"
                    ? "The email didn't send. Try again in a minute."
                    : ""}
          </p>
        </div>
      )}
    </article>
    </div>
  );
}

export default PaymentReceipt;
