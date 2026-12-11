# Password input (`password-input`)

Install: `pnpm dlx asta-ui@latest add password-input`. Import from `@/components/astabyte/password-input`. Page: https://ui.astabyte.com/password-input

## API

```tsx
export interface PasswordRule {
  label: string;
  test: (value: string) => boolean;
}

export const DEFAULT_PASSWORD_RULES

export function passwordStrength(value: string, rules: PasswordRule[] = DEFAULT_PASSWORD_RULES)

export interface PasswordFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "size"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, strength: ReturnType<typeof passwordStrength>) => void;
  label?: string;
  rules?: PasswordRule[];
  /** Show the segmented strength meter. */
  meter?: boolean;
  /** Show the rule checklist under the meter. */
  checklist?: boolean;
  className?: string;
}

export function PasswordField({
  value,
  defaultValue = "",
  onChange,
  label = "Password",
  rules = DEFAULT_PASSWORD_RULES,
  meter = true,
  checklist = true,
  className,
  id,
  autoComplete = "new-password",
  ...rest
}: PasswordFieldProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { PasswordField } from "@/components/astabyte/password-input";

export default function PasswordInputDemo() {
  const [strong, setStrong] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (strong) return setSaved(true);
          // The button stays on: a weak password gets focus instead.
          (e.currentTarget.elements.namedItem("password") as HTMLInputElement | null)?.focus();
        }}
        className="flex w-full max-w-[400px] flex-col gap-5 rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] p-5 sm:p-6"
      >
        <div>
          <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Choose a new password</p>
          <p className="mt-1 text-[13.5px] text-mute">You use it to sign in on every device.</p>
        </div>
        <PasswordField
          label="New password"
          defaultValue="harbour42"
          placeholder="Type a password…"
          onChange={(_, s) => {
            setStrong(s.strong);
            setSaved(false);
          }}
        />
        <Button type="submit" variant={saved ? "outline" : "accent"} className="w-full">
          {saved ? "✓ Password updated" : "Update password"}
        </Button>
      </form>
    </div>
  );
}
```
