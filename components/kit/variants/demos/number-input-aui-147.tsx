"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { TopUpAmountInput } from "@/components/kit/variants/number-input-aui-147";

const MIN = 10_000;
const MAX = 5_000_000;
const FEE = 2_500;
const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function Demo() {
  const [amount, setAmount] = useState<number | null>(100_000);
  const [balance, setBalance] = useState(245_000);
  const [state, setState] = useState<"idle" | "paying" | "done">("idle");
  const [error, setError] = useState<string | undefined>();
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(t.current), []);

  const ok = amount !== null && amount >= MIN && amount <= MAX;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ok) {
      setError(amount === null ? "Enter an amount to top up" : amount < MIN ? `Top up at least ${rp(MIN)}` : `The most per top-up is ${rp(MAX)}`);
      document.getElementById("topup-amount")?.focus();
      return;
    }
    setState("paying");
    t.current = setTimeout(() => {
      setBalance((b) => b + amount);
      setState("done");
    }, 1100);
  };

  return (
    <div className="flex min-h-[520px] w-full items-center justify-center p-4 sm:p-8">
      <form noValidate onSubmit={submit} className="flex w-full max-w-[420px] flex-col gap-5 rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Top up balance</p>
            <p className="mt-0.5 text-[12.5px] text-mute">Astabyte AI credits for your workspace</p>
          </div>
          <div className="text-right">
            <p className="text-[11.5px] text-mute">Balance</p>
            <p className="text-[14px] font-medium tabular-nums text-ink" aria-live="polite">
              {rp(balance)}
            </p>
          </div>
        </div>

        {state === "done" ? (
          <div role="status" className="flex flex-col items-center gap-3 rounded-[12px] bg-paper-2 px-4 py-8 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand text-on-brand">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            </span>
            <p className="text-[14px] font-medium text-ink">{rp(amount ?? 0)} added</p>
            <p className="text-[12.5px] text-mute">Paid with BCA virtual account. A receipt is in your email.</p>
            <button type="button" onClick={() => setState("idle")} className="mt-1 h-9 rounded-lg px-3 text-[13px] font-medium text-ink outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50">
              Top up again
            </button>
          </div>
        ) : (
          <>
            <TopUpAmountInput
              id="topup-amount"
              name="amount"
              value={amount}
              onChange={(n) => {
                setAmount(n);
                setError(undefined);
              }}
              min={MIN}
              max={MAX}
              presets={[50_000, 100_000, 250_000, 1_000_000]}
              hint={`From ${rp(MIN)} to ${rp(MAX)} per top-up`}
              error={error}
              disabled={state === "paying"}
            />
            <dl className="flex flex-col gap-1.5 border-t border-line pt-4 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-mute">Top-up</dt>
                <dd className="tabular-nums text-ink-2">{ok ? rp(amount) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-mute">Bank fee</dt>
                <dd className="tabular-nums text-ink-2">{rp(FEE)}</dd>
              </div>
              <div className="flex justify-between gap-3 pt-1 text-[14px]">
                <dt className="font-medium text-ink">You pay</dt>
                <dd className="font-medium tabular-nums text-ink">{ok ? rp(amount + FEE) : "—"}</dd>
              </div>
            </dl>
            <button
              type="submit"
              aria-busy={state === "paying"}
              disabled={state === "paying"}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[background-color,transform,opacity] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-60"
            >
              {state === "paying" ? "Opening payment…" : ok ? `Pay ${rp(amount + FEE)}` : "Pay now"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}
