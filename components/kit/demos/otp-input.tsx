"use client";

import { useState } from "react";
import { OtpInput } from "@/components/kit/otp-input";

// The "right" code for this demo.
const CODE = "424242";

export default function OtpInputDemo() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "wrong" | "ok">("idle");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-10">
      <div className="flex w-full max-w-[420px] flex-col items-center gap-7 rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] px-4 py-8 sm:px-8">
        <div className="flex flex-col items-center text-center">
          <span className={`grid h-12 w-12 place-items-center rounded-[14px] transition-colors duration-300 ${status === "ok" ? "bg-brand text-on-brand" : "bg-[color-mix(in_srgb,var(--color-brand)_12%,transparent)] text-brand"}`}>
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth={status === "ok" ? 2.25 : 1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {status === "ok" ? (
                <path d="m4 12.5 5.5 5.5L20 7" pathLength={1} strokeDasharray="1 2" className="transition-[stroke-dashoffset] delay-300 duration-500 [stroke-dashoffset:0] starting:[stroke-dashoffset:1.1] motion-reduce:transition-none" />
              ) : (
                <>
                  <rect x="6.5" y="3" width="11" height="18" rx="2.5" />
                  <path d="M11 18h2" />
                </>
              )}
            </svg>
          </span>
          <p className="mt-4 text-[17px] font-medium tracking-[-0.02em] text-ink">Check your phone</p>
          <p className="mt-1 text-[13.5px] text-mute">
            We sent a code to <span className="tabular-nums text-ink">+1 (415) ••• 0192</span>
          </p>
        </div>

        <OtpInput
          value={code}
          groupSize={3}
          error={status === "wrong"}
          onChange={(v) => {
            setCode(v);
            if (status !== "idle") setStatus("idle");
          }}
          onComplete={(v) => setStatus(v === CODE ? "ok" : "wrong")}
        />

        <p className="-mt-2 h-5 text-[13px]" aria-live="polite">
          {status === "ok" ? (
            <span className="text-brand">That&apos;s it. You are signed in.</span>
          ) : status === "wrong" ? (
            <span className="text-ink-2">That code didn&apos;t match. Try 424242.</span>
          ) : (
            <span className="text-mute">
              Didn&apos;t get it?{" "}
              <button type="button" onClick={() => setCode("")} className="rounded-sm font-medium text-ink underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
                Resend the code
              </button>
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
