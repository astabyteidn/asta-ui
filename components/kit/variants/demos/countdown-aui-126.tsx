"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/kit/button";
import { ResendCountdown } from "@/components/kit/variants/countdown-aui-126";

export default function Demo() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [state, setState] = useState<"idle" | "checking" | "ok">("idle");
  const input = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      setError("Enter all 6 digits from the message.");
      input.current?.focus();
      return;
    }
    setError("");
    setState("checking");
    later(() => {
      if (code === "000000") {
        setState("idle");
        setError("That code is wrong or expired. Request a new one below.");
        input.current?.focus();
      } else setState("ok");
    }, 900);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        noValidate
        onSubmit={submit}
        className="w-full max-w-[400px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6"
      >
        <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M2.5 12.5 3.3 10A5.5 5.5 0 1 1 6 12.7Z" />
          </svg>
        </span>
        <h3 className="mt-4 text-balance text-[17px] font-medium tracking-[-0.02em] text-ink">Check your WhatsApp</h3>
        <p className="mt-1.5 text-pretty text-[13.5px] leading-relaxed text-mute">
          We sent a 6-digit code to <span className="whitespace-nowrap font-medium tabular-nums text-ink">+62 812-3456-7890</span> to finish signing in to Astabyte.
        </p>

        <label htmlFor="otp-126" className="mt-6 block text-[12px] font-medium text-ink-2">
          Verification code
        </label>
        <input
          ref={input}
          id="otp-126"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          value={code}
          disabled={state !== "idle"}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? "otp-126-err" : undefined}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className="mt-1.5 h-12 w-full rounded-[10px] bg-paper-2 px-3 text-center font-mono text-[20px] tracking-[0.42em] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[box-shadow,background-color] duration-200 placeholder:text-mute focus:bg-paper focus:shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_14%,transparent)] disabled:opacity-60 aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
        />
        {error && (
          <p id="otp-126-err" className="mt-2 text-pretty text-[12.5px] font-medium text-ink">
            <span aria-hidden>! </span>
            {error}
          </p>
        )}

        <Button type="submit" loading={state === "checking"} disabled={state === "ok"} className="mt-4 w-full">
          {state === "ok" ? "Signed in" : "Verify and sign in"}
        </Button>
        <p className="sr-only" aria-live="polite">
          {state === "ok" ? "Code accepted. You are signed in." : ""}
        </p>

        <div className="mt-5 border-t border-line pt-4">
          <ResendCountdown
            seconds={15}
            destination="+62 812-3456-7890"
            onResend={() =>
              new Promise<void>((resolve) => {
                setCode("");
                setError("");
                later(resolve, 900);
              })
            }
          />
        </div>
        <p className="mt-3 text-[12px] text-mute">
          Tip: <span className="font-mono">000000</span> shows the wrong-code error.
        </p>
      </form>
    </div>
  );
}
