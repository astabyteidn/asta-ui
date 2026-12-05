"use client";

import { MagicLinkSignIn } from "@/components/kit/variants/sign-in-aui-015";

const send = (email: string) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (email.endsWith("@blocked.com") ? reject(new Error("That domain can't receive sign-in links. Use your work email.")) : resolve()), 1100),
  );

// Any code works except 000000, which shows the wrong-code state.
const verify = (code: string) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (code === "000000" ? reject(new Error("That code didn't work. Check the email and try again.")) : resolve()), 900));

export default function Demo() {
  return (
    <div
      className="flex min-h-[600px] w-full items-center justify-center px-4 py-10 sm:px-10"
      style={{ background: "linear-gradient(color-mix(in srgb, var(--color-brand) 7%, var(--color-paper-2)), var(--color-paper-2) 70%)" }}
    >
      <MagicLinkSignIn defaultEmail="maya@astabyte.com" onSend={send} onVerify={verify} />
    </div>
  );
}
