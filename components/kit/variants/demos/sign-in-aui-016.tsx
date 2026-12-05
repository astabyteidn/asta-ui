"use client";

import { SplitSignIn } from "@/components/kit/variants/sign-in-aui-016";

const ART = "/lab/art/grande-jatte.webp";

// "wrongpass" shows the error state.
const signIn = ({ password }: { email: string; password: string }) =>
  new Promise<void>((resolve, reject) => setTimeout(() => (password === "wrongpass" ? reject(new Error("That password doesn't match. Try again or reset it.")) : resolve()), 1200));

export default function Demo() {
  return (
    <div
      className="flex min-h-[640px] w-full items-center justify-center px-4 py-10 sm:px-10"
      style={{ background: "linear-gradient(color-mix(in srgb, var(--color-brand) 7%, var(--color-paper-2)), var(--color-paper-2) 70%)" }}
    >
      <SplitSignIn image={ART} onSubmit={signIn} />
    </div>
  );
}
