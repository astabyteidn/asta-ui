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
    <div className="flex min-h-[460px] w-full items-start justify-center p-6 pt-12 sm:p-10 sm:pt-14">
      <form
        className="flex w-full max-w-[380px] flex-col gap-5"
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
          <p className="text-[18px] font-medium tracking-[-0.02em] text-ink">Turn on two-step sign-in</p>
          <p className="mt-1 text-[13px] leading-snug text-mute">We text a six-digit code to this number each time you sign in to Astabyte.</p>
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
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-[12px] tabular-nums text-mute" aria-live="polite">
            {sent ? `Code sent to ${value?.e164}` : value?.e164 ? `${value.e164}${value.valid ? "" : " · keep typing"}` : "No number yet"}
          </p>
          <Button type="submit" size="sm" variant="accent">
            Send code
          </Button>
        </div>
      </form>
    </div>
  );
}
```
