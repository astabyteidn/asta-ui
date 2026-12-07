"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneVerifyField } from "@/components/kit/variants/phone-input-aui-185";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

export default function Demo() {
  const timers = useRef<number[]>([]);
  const [sentTo, setSentTo] = useState("");
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[440px] p-5 sm:p-6 ${CARD}`}>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[12px] tabular-nums text-mute">Step 2 of 3</p>
          <div aria-hidden className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-1 w-6 rounded-full ${i < 2 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]"}`} />
            ))}
          </div>
        </div>
        <h3 className="mt-3 text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Add a phone for sign-in codes</h3>
        <p className="mb-5 mt-1 text-pretty text-[13px] leading-relaxed text-mute">Astabyte asks for a code when you sign in on a new device.</p>
        <PhoneVerifyField
          country="ID"
          onSend={(e164) =>
            new Promise<void>((resolve, reject) => {
              timers.current.push(
                window.setTimeout(() => {
                  if (e164.endsWith("0000")) reject(new Error("This number can’t receive codes. Try another one."));
                  else {
                    setSentTo(e164);
                    resolve();
                  }
                }, 900),
              );
            })
          }
          onChangeNumber={() => setSentTo("")}
        />
        <p className="mt-5 text-[12px] text-mute">
          {sentTo ? (
            <>
              Saved as <span className="font-mono text-ink-2">{sentTo}</span>.
            </>
          ) : (
            "Tip: a number ending in 0000 shows the send error."
          )}
        </p>
      </div>
    </div>
  );
}
