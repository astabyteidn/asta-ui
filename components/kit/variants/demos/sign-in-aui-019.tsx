"use client";

import { useRef } from "react";
import { Badge } from "@/components/kit/badge";
import { PasskeySignIn } from "@/components/kit/variants/sign-in-aui-019";

const METHODS = ["Face ID", "Touch ID", "Windows Hello", "Security key"];

export default function Demo() {
  // The first try fails so you can see the error, the next one succeeds.
  const tries = useRef(0);
  const passkey = () =>
    new Promise<void>((resolve, reject) => setTimeout(() => (tries.current++ === 0 ? reject(new Error("Your device didn't answer in time. Try again.")) : resolve()), 2000));
  return (
    <div
      className="flex min-h-[620px] w-full flex-col items-center justify-center px-4 py-10 sm:px-10"
      style={{ background: "linear-gradient(color-mix(in srgb, var(--color-brand) 7%, var(--color-paper)), var(--color-paper-2))" }}
    >
      <PasskeySignIn onPasskey={passkey} onPassword={() => new Promise((r) => setTimeout(r, 1200))} />
      <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
        <span className="mr-1 text-[12.5px] text-mute">Works with</span>
        {METHODS.map((m) => (
          <Badge key={m} variant="outline" size="sm">
            {m}
          </Badge>
        ))}
      </div>
    </div>
  );
}
