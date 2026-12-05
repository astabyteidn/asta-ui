"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneVerifyField } from "@/components/kit/variants/phone-input-aui-185";

export default function Demo() {
  const timers = useRef<number[]>([]);
  const [sentTo, setSentTo] = useState("");
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[400px] rounded-[14px] bg-paper p-6 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]">
        <p className="text-[12.5px] font-medium tabular-nums text-mute">Step 2 of 3</p>
        <h3 className="mt-1 text-[17px] font-medium tracking-[-0.02em] text-ink">Add a phone for sign-in codes</h3>
        <p className="mb-5 mt-1.5 text-[13.5px] leading-relaxed text-mute">Astabyte asks for a code when you sign in on a new device.</p>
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
        <p className="mt-4 border-t border-line pt-3 text-[12px] text-mute">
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
