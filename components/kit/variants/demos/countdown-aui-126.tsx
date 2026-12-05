"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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
        className="w-full max-w-[380px] rounded-[14px] bg-paper p-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]"
      >
        <h3 className="text-[17px] font-medium tracking-[-0.02em] text-ink">Check your WhatsApp</h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-mute">
          We sent a 6-digit code to <span className="font-medium tabular-nums text-ink">+62 812-3456-7890</span> to finish signing in to Astabyte.
        </p>

        <label htmlFor="otp-126" className="mt-5 block text-[13px] font-medium text-ink">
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
          className="mt-1.5 h-11 w-full rounded-[8px] bg-paper px-3 text-center font-mono text-[18px] tracking-[0.4em] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-shadow duration-200 placeholder:text-mute/70 focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] disabled:opacity-60 aria-invalid:shadow-[inset_0_0_0_1.5px_var(--color-ink)]"
        />
        {error && (
          <p id="otp-126-err" className="mt-1.5 text-[12.5px] font-medium text-ink">
            <span aria-hidden>! </span>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={state !== "idle"}
          className="mt-4 h-10 w-full rounded-[8px] bg-ink text-[13.5px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-60"
        >
          {state === "checking" ? "Checking…" : state === "ok" ? "Signed in" : "Verify and sign in"}
        </button>
        <p className="sr-only" aria-live="polite">
          {state === "ok" ? "Code accepted. You are signed in." : ""}
        </p>

        <div className="mt-4 border-t border-line pt-3">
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
        <p className="mt-3 text-[12px] text-mute">Tip: 000000 shows the wrong-code error.</p>
      </form>
    </div>
  );
}
