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

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <form onSubmit={(e) => e.preventDefault()} className="flex w-full max-w-sm flex-col gap-6 rounded-xl bg-paper-2 p-5">
        <div>
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Choose a new password</p>
          <p className="mt-1 text-[13px] text-mute">You will use it to sign in on every device.</p>
        </div>
        <PasswordField label="New password" placeholder="Type a password…" onChange={(_, s) => setStrong(s.strong)} />
        <Button type="submit" disabled={!strong}>
          Update password
        </Button>
      </form>
    </div>
  );
}
```
