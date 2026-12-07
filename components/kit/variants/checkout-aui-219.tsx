"use client";

import { useId, useState } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "cubic-bezier(.16,1,.3,1)";
const CSS = `
@keyframes aui219-in { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
@keyframes aui219-pop { from { opacity: 0; transform: scale(.9) } to { opacity: 1; transform: scale(1) } }
@media (prefers-reduced-motion: reduce) { .aui219 * { animation: none !important } }
`;

export interface PaySheetItem {
  name: string;
  /** Unit price in the smallest unit you format with, e.g. rupiah. */
  price: number;
  qty: number;
}

export interface PaySheetMethod {
  id: string;
  /** e.g. "Visa ending 4242". */
  label: string;
  /** e.g. "Expires 08/28". */
  detail?: string;
  kind: "card" | "bank" | "wallet";
}

export interface PaySheetProps {
  merchant?: string;
  items?: PaySheetItem[];
  shipping?: number;
  /** Delivery address summary. */
  address?: { name: string; line: string };
  methods?: PaySheetMethod[];
  defaultMethod?: string;
  /** Formats money. */
  format?: (n: number) => string;
  /** Called with the method id. Reject to show a decline message and keep the sheet filled in. */
  onPay?: (methodId: string, total: number) => Promise<void>;
  onChangeAddress?: () => void;
  /** Adds a close button. */
  onClose?: () => void;
  className?: string;
}

const ITEMS: PaySheetItem[] = [
  { name: "Linen overshirt, sand, M", price: 489000, qty: 1 },
  { name: "Canvas tote", price: 159000, qty: 2 },
];
const METHODS: PaySheetMethod[] = [
  { id: "visa", label: "Visa ending 4242", detail: "Expires 08/28", kind: "card" },
  { id: "va", label: "Bank transfer", detail: "Virtual account, confirmed in minutes", kind: "bank" },
  { id: "wallet", label: "E-wallet", detail: "Scan a QR code to pay", kind: "wallet" },
];
const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const ICON: Record<PaySheetMethod["kind"], string> = {
  card: "M2 4.5h12v7H2zM2 7h12M4.5 9.5h2.5",
  bank: "M2.5 6 8 3l5.5 3M3.5 6.5v5M6.5 6.5v5M9.5 6.5v5M12.5 6.5v5M2.5 13h11",
  wallet: "M3 4.5h9.5v7.5H3zM10 8.2h1",
};

/**
 * aui-219 · A one-step pay sheet for a returning customer: the total up top, the order folded, the saved address
 * and payment methods ready, one Pay button. Paying shows progress in place, then a receipt; a decline says what
 * to do and keeps every choice.
 */
export function PaySheet({
  merchant = "Astabyte Store",
  items = ITEMS,
  shipping = 18000,
  address = { name: "Rani Putri", line: "Jl. Kemang Raya 21, Jakarta Selatan 12730" },
  methods = METHODS,
  defaultMethod,
  format = rupiah,
  onPay = async () => wait(1200),
  onChangeAddress,
  onClose,
  className,
}: PaySheetProps) {
  const id = useId();
  const [method, setMethod] = useState(defaultMethod ?? methods[0]?.id);
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "paying" | "paid" | "declined">("idle");
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const total = subtotal + shipping;
  const count = items.reduce((s, i) => s + i.qty, 0);
  const m = methods.find((x) => x.id === method);

  const pay = async () => {
    if (!method || state === "paying") return;
    setState("paying");
    try {
      await onPay(method, total);
      setState("paid");
    } catch {
      setState("declined");
    }
  };

  return (
    <section
      aria-label={`Pay ${merchant}`}
      className={cx(
        "aui219 w-full max-w-[400px] rounded-[14px] bg-paper text-ink shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]",
        className,
      )}
    >
      <style href="asta-checkout-aui-219" precedence="asta">
        {CSS}
      </style>
      {state === "paid" ? (
        <div className="flex flex-col items-center px-6 py-10 text-center" style={{ animation: `aui219-in .4s ${EASE} both` }} role="status">
          <span className="grid size-12 place-items-center rounded-full bg-brand bg-[image:linear-gradient(rgb(255_255_255/0.16),transparent)] text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_0_0_6px_color-mix(in_srgb,var(--color-brand)_12%,transparent),0_6px_16px_-6px_color-mix(in_srgb,var(--color-brand)_50%,transparent)]" style={{ animation: `aui219-pop .45s ${EASE} .05s both` }}>
            <svg viewBox="0 0 16 16" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
          </span>
          <p className="mt-5 text-[13px] text-mute">Payment complete</p>
          <p className="mt-0.5 whitespace-nowrap text-[28px] font-medium tabular-nums tracking-[-0.025em]">{format(total)}</p>
          <p className="mt-3 rounded-[6px] bg-paper-2 px-2 py-0.5 text-[12px] tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            {m?.label} · Order #A-20481
          </p>
          <p className="mt-4 max-w-[300px] text-pretty text-[13px] text-mute">A receipt is on its way to your email. Delivery to {address.name} in 2–3 days.</p>
        </div>
      ) : (
        <>
          <header className="flex items-start justify-between gap-3 px-5 pt-5">
            <div>
              <p className="flex items-center gap-2 text-[13px] text-mute">
                <span aria-hidden className="grid size-5 place-items-center rounded-[6px] bg-ink text-[10px] font-medium text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]">
                  {merchant[0]}
                </span>
                {merchant}
              </p>
              <p className="mt-2 whitespace-nowrap text-[32px] font-medium leading-none tabular-nums tracking-[-0.03em]">{format(total)}</p>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid size-8 place-items-center rounded-[7px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="m5 5 14 14" />
                  <path d="M19 5 5 19" />
                </svg>
              </button>
            )}
          </header>

          {/* The order, folded by default. */}
          <div className="mx-5 mt-4 rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`${id}-items`}
              onClick={() => setOpen((o) => !o)}
              className="flex h-11 w-full items-center justify-between gap-2 rounded-[10px] px-3 text-[13px] text-ink-2 outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              <span className="min-w-0 truncate tabular-nums">
                {count} items · shipping {format(shipping)}
              </span>
              <span className="flex shrink-0 items-center gap-1 font-medium text-ink">
                {open ? "Hide" : "Show"}
                <svg strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" className={cx("size-3.5 transition-transform duration-200 ease-[cubic-bezier(.16,1,.3,1)]", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </button>
            {open && (
              <ul id={`${id}-items`} className="space-y-1.5 px-3 pb-3 text-[13px]" style={{ animation: `aui219-in .25s ${EASE} both` }}>
                {items.map((it) => (
                  <li key={it.name} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate text-ink-2">
                      {it.qty} × {it.name}
                    </span>
                    <span className="shrink-0 whitespace-nowrap tabular-nums text-ink">{format(it.price * it.qty)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-3 border-t border-line pt-1.5 text-ink-2">
                  <span>Shipping</span>
                  <span className="whitespace-nowrap tabular-nums">{format(shipping)}</span>
                </li>
              </ul>
            )}
          </div>

          <div className="mx-5 mt-4 flex items-start justify-between gap-3 text-[13px]">
            <div className="min-w-0">
              <p className="text-[12px] text-mute">Deliver to</p>
              <p className="mt-0.5 font-medium">{address.name}</p>
              <p className="truncate text-ink-2">{address.line}</p>
            </div>
            {onChangeAddress && (
              <Button variant="ghost" size="xs" onClick={onChangeAddress} className="shrink-0 text-brand">
                Change
              </Button>
            )}
          </div>

          <fieldset className="mx-5 mt-4" disabled={state === "paying"}>
            <legend className="mb-1.5 text-[12px] text-mute">Pay with</legend>
            <div className="space-y-1.5">
              {methods.map((x) => (
                <label
                  key={x.id}
                  className={cx(
                    "flex cursor-pointer items-center gap-3 rounded-[10px] px-3 py-2.5 transition-[box-shadow,background-color] duration-150 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/50",
                    method === x.id
                      ? "bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1.5px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
                      : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)] hover:bg-paper-2/70",
                  )}
                >
                  <input type="radio" name={`${id}-method`} value={x.id} checked={method === x.id} onChange={() => setMethod(x.id)} className="sr-only" />
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                      <path d={ICON[x.kind]} />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-medium">{x.label}</span>
                    {x.detail && <span className="block truncate text-[12px] text-mute">{x.detail}</span>}
                  </span>
                  <span aria-hidden className={cx("grid size-4 shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-150", method === x.id ? "bg-brand" : "shadow-[inset_0_0_0_1.5px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]")}>
                    {method === x.id && <span className="size-1.5 rounded-full bg-paper" style={{ animation: `aui219-pop .25s ${EASE} both` }} />}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="p-5">
            {state === "declined" && (
              <p role="alert" className="mb-3 flex gap-2 rounded-[10px] bg-paper-2 px-3 py-2.5 text-[12.5px] leading-snug text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]" style={{ animation: `aui219-in .3s ${EASE} both` }}>
                <svg viewBox="0 0 24 24" className="mt-px size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7.5v5" />
                  <path d="M12 16.25h.01" />
                </svg>
                <span className="text-pretty">
                  <span className="font-medium">Payment declined.</span> {m?.label} didn&apos;t go through and you weren&apos;t charged. Pick another method or try again.
                </span>
              </p>
            )}
            <Button size="lg" onClick={pay} loading={state === "paying"} aria-busy={state === "paying" || undefined} className="h-12 w-full text-[15px]">
              {state === "paying" ? "Processing…" : <span className="whitespace-nowrap tabular-nums">Pay {format(total)}</span>}
            </Button>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11.5px] text-mute">
              <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <rect x="3" y="7" width="10" height="7" rx="1.5" />
                <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
              </svg>
              Encrypted payment. You won&apos;t be charged twice.
            </p>
          </div>
        </>
      )}
    </section>
  );
}

export default PaySheet;
