"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";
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
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form noValidate onSubmit={submit} className="flex w-full max-w-[440px] flex-col gap-5 rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <rect x="1.75" y="3.5" width="12.5" height="9" rx="2" />
                <path d="M1.75 6.5h12.5M4.5 10h2" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Top up balance</p>
              <p className="text-[13px] text-mute">Astabyte AI credits</p>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[12px] text-mute">Balance</p>
            <p className="whitespace-nowrap text-[14px] font-medium tabular-nums tracking-[-0.01em] text-ink" aria-live="polite">
              {rp(balance)}
            </p>
          </div>
        </div>

        {state === "done" ? (
          <div role="status" className="flex flex-col items-center gap-2 rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] px-4 py-8 text-center">
            <span className="mb-1 grid h-10 w-10 place-items-center rounded-full bg-brand text-on-brand shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="m3.5 8.5 3 3 6-7" />
              </svg>
            </span>
            <p className="text-[15px] font-medium tracking-[-0.015em] tabular-nums text-ink">{rp(amount ?? 0)} added</p>
            <p className="text-pretty text-[13px] text-mute">Paid with BCA virtual account. The receipt is in your email.</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => setState("idle")}>
              Top up again
            </Button>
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
            <dl className="flex flex-col gap-2 rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] px-4 py-3.5 text-[13px]">
              <div className="flex justify-between gap-3">
                <dt className="text-mute">Top-up</dt>
                <dd className="whitespace-nowrap tabular-nums text-ink-2">{ok ? rp(amount) : "—"}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-mute">Bank fee</dt>
                <dd className="whitespace-nowrap tabular-nums text-ink-2">{rp(FEE)}</dd>
              </div>
              <div className="mt-1 flex justify-between gap-3 border-t border-line pt-2.5 text-[14px]">
                <dt className="font-medium text-ink">You pay</dt>
                <dd className="whitespace-nowrap font-medium tabular-nums tracking-[-0.01em] text-ink">{ok ? rp(amount + FEE) : "—"}</dd>
              </div>
            </dl>
            <Button type="submit" size="lg" loading={state === "paying"} aria-label={state === "paying" ? "Opening payment" : undefined} className="w-full">
              {ok ? `Pay ${rp(amount + FEE)}` : "Pay now"}
            </Button>
          </>
        )}
      </form>
    </div>
  );
}
