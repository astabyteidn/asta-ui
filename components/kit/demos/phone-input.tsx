"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { PhoneInput, type PhoneValue } from "@/components/kit/phone-input";

export default function PhoneInputDemo() {
  const [value, setValue] = useState<PhoneValue | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  return (
    <div className="flex min-h-[480px] w-full items-start justify-center p-5 pt-10 sm:p-10 sm:pt-14">
      <form
        className="flex w-full max-w-[400px] flex-col gap-5 rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] p-5 sm:p-6"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (value?.valid) return setSent(true);
          // The button stays enabled: an unfinished number gets a message and focus instead.
          setError(value?.e164 ? "Finish the number, then send the code." : "Enter your phone number first.");
          (e.currentTarget.elements.namedItem("phone") as HTMLInputElement | null)?.focus();
        }}
      >
        <div>
          <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Turn on two-step sign-in</p>
          <p className="mt-1 text-[13.5px] leading-snug text-mute">We text you a code each time you sign in.</p>
        </div>
        <PhoneInput
          defaultCountry="ID"
          hint="Try pasting +44 7700 900123"
          name="phone"
          error={error}
          onChange={(v) => {
            setValue(v);
            setSent(false);
            setError("");
          }}
        />
        <Button type="submit" variant={sent ? "outline" : "accent"} className="w-full">
          {sent ? `✓ Code sent to ${value?.e164}` : "Send code"}
        </Button>
      </form>
    </div>
  );
}
