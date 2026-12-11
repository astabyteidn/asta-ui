# Phone input (`phone-input`)

Install: `pnpm dlx asta-ui@latest add phone-input`. Import from `@/components/astabyte/phone-input`. Page: https://ui.astabyte.com/phone-input

## API

```tsx
export interface PhoneCountry {
  /** ISO 3166 code, e.g. "ID". */
  code: string;
  name: string;
  /** Calling code without the plus, e.g. "62". */
  dial: string;
  /** National format, one # per digit, e.g. "###-####-####". */
  mask: string;
}

export const PHONE_COUNTRIES

export function formatPhone(digits: string, mask: string)

export interface PhoneValue {
  /** E.164, e.g. "+6281234567890". Empty when there are no digits. */
  e164: string;
  country: PhoneCountry;
  /** Every slot of the mask is filled. */
  valid: boolean;
}

export interface PhoneInputProps {
  countries?: PhoneCountry[];
  /** ISO code of the starting country. */
  defaultCountry?: string;
  /** Starting national digits. */
  defaultValue?: string;
  onChange?: (value: PhoneValue) => void;
  label?: string;
  hint?: string;
  /** An error from outside, e.g. on submit. It replaces the hint. Without it, an unfinished number shows an error on blur. */
  error?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
}

export function PhoneInput({
  countries = PHONE_COUNTRIES,
  defaultCountry = "US",
  defaultValue = "",
  onChange,
  label = "Phone number",
  hint,
  error,
  name = "phone",
  disabled,
  className,
}: PhoneInputProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { PhoneInput, type PhoneValue } from "@/components/astabyte/phone-input";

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
```
