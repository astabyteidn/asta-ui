"use client";

import { StepSignIn } from "@/components/kit/variants/sign-in-aui-018";

// Try nobody@astabyte.com to see the "no account" error.
const checkEmail = (email: string) =>
  new Promise<{ name?: string }>((resolve, reject) =>
    setTimeout(() => (email.startsWith("nobody@") ? reject(new Error("There's no account for that email. Check the spelling or create one.")) : resolve({ name: "Maya Lindqvist" })), 800),
  );

export default function Demo() {
  return (
    <div
      className="flex min-h-[560px] w-full flex-col items-center justify-center px-4 py-10 sm:px-8"
      style={{ background: "linear-gradient(color-mix(in srgb, var(--color-brand) 7%, var(--color-paper)), var(--color-paper-2))" }}
    >
      <StepSignIn defaultEmail="maya@astabyte.com" onEmail={checkEmail} onSubmit={() => new Promise((r) => setTimeout(r, 1200))} />
      <p className="mt-6 text-[12.5px] text-mute">Protected by single sign-on when your team turns it on.</p>
    </div>
  );
}
