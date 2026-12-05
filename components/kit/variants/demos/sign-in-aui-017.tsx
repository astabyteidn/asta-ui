"use client";

import { SocialSignIn } from "@/components/kit/variants/sign-in-aui-017";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// Emails at @blocked.com show the error state.
const sendLink = (email: string) =>
  wait(1100).then(() => {
    if (email.endsWith("@blocked.com")) throw new Error("That domain can't receive sign-in links. Use your work email.");
  });

export default function Demo() {
  return (
    <div
      className="flex min-h-[600px] w-full items-center justify-center px-4 py-10 sm:px-10"
      style={{ background: "linear-gradient(color-mix(in srgb, var(--color-brand) 7%, var(--color-paper-2)), var(--color-paper-2) 70%)" }}
    >
      <SocialSignIn hint onProvider={() => wait(1400)} onEmail={sendLink} />
    </div>
  );
}
