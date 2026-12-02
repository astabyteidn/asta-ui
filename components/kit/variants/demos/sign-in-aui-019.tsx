"use client";

import { useRef } from "react";
import { PasskeySignIn } from "@/components/kit/variants/sign-in-aui-019";

const METHODS = [
  { label: "Face ID", d: "M4 8.5v-3A1.5 1.5 0 0 1 5.5 4h3M15.5 4h3A1.5 1.5 0 0 1 20 5.5v3M20 15.5v3a1.5 1.5 0 0 1-1.5 1.5h-3M8.5 20h-3A1.5 1.5 0 0 1 4 18.5v-3M9 9.5v1M15 9.5v1M12 9.5V13h-1M9 15.5a4 4 0 0 0 6 0" },
  { label: "Touch ID", d: "M12 11.5c0 3.5-.6 6.2-1.6 8.5M9 14.5V12a3 3 0 0 1 6 0c0 2.5-.3 4.6-.9 6.5M5.6 15.5c.3-1.1.4-2.3.4-3.5a6 6 0 0 1 11.3-2.8M18 12.5c0 2.2-.3 4.2-.9 6" },
  { label: "Security key", d: "M9 3.75h6v9H9zM7.5 12.75h9V19.5a1.5 1.5 0 0 1-1.5 1.5H9a1.5 1.5 0 0 1-1.5-1.5V12.75ZM11.25 6.75h1.5" },
];

export default function Demo() {
  // The first try fails so you can see the error, the next one succeeds.
  const tries = useRef(0);
  const passkey = () =>
    new Promise<void>((resolve, reject) => setTimeout(() => (tries.current++ === 0 ? reject(new Error("The request timed out. Try again.")) : resolve()), 2000));
  return (
    <div className="relative isolate flex min-h-[620px] w-full flex-col items-center justify-center overflow-hidden bg-paper px-4 py-10 sm:px-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(45% 50% at 50% 42%, color-mix(in srgb, var(--color-brand) 14%, transparent), transparent 70%)" }}
      />
      <p className="mb-5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-mute">Passwords are optional now</p>
      <PasskeySignIn onPasskey={passkey} onPassword={() => new Promise((r) => setTimeout(r, 1200))} />
      <ul className="mt-7 flex flex-wrap items-center justify-center gap-2">
        {METHODS.map((m) => (
          <li key={m.label} className="flex items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[12.5px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-mute" fill="none" stroke="currentColor" strokeWidth="1.95" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={m.d} />
            </svg>
            {m.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
