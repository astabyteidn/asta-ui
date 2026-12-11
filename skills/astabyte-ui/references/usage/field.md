# Form field (`field`)

Install: `pnpm dlx asta-ui@latest add field`. Import from `@/components/astabyte/field`. Page: https://ui.astabyte.com/field

## API

```tsx
export interface FieldProps {
  label: ReactNode;
  /** Help text under the input. Replaced by the error while there is one. */
  hint?: ReactNode;
  /** An error message. Each time it changes to a new message the field shakes once. */
  error?: ReactNode;
  required?: boolean;
  /** Draws a tick at the end of the input. Leave room for it, e.g. `pr-9`. */
  valid?: boolean;
  /** Shown on the right of the label, e.g. "Optional" or a character count. */
  aside?: ReactNode;
  className?: string;
  /** Any single input-like element. It receives `id`, `aria-describedby`, `aria-invalid` and `aria-required`. */
  children: ReactElement<Record<string, unknown>>;
}

export function Field({ label, hint, error, required, valid, aside, className, children }: FieldProps)

export const fieldInputClass
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { Field, fieldInputClass } from "@/components/astabyte/field";

type Errors = { email?: string; username?: string };

const check = {
  email: (v: string) => (!v.trim() ? "Enter your email." : !/^\S+@\S+\.\S+$/.test(v.trim()) ? "Enter an email like name@company.com." : undefined),
  username: (v: string) => (v.length < 3 ? "Use at least 3 characters, like ada-lovelace." : undefined),
};

export default function FieldDemo() {
  const [email, setEmail] = useState("maya@astabyte.com");
  const [username, setUsername] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);

  // Errors show on blur or submit. Typing only clears them, once the value is fixed.
  const blur = (k: keyof Errors, v: string) => v && setErrors((x) => ({ ...x, [k]: check[k](v) }));
  const edit = (k: keyof Errors, v: string) => {
    setDone(false);
    if (errors[k] && !check[k](v)) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = { email: check.email(email), username: check.username(username) };
    setErrors(next);
    setDone(!next.email && !next.username);
    // Send focus to the first field that needs fixing.
    const first = next.email ? "email" : next.username ? "username" : null;
    if (first) (e.currentTarget.elements.namedItem(first) as HTMLInputElement | null)?.focus();
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <form onSubmit={submit} noValidate className="flex w-full max-w-sm flex-col gap-5">
        <div>
          <p className="text-[17px] font-medium tracking-[-0.02em] text-ink">Create your account</p>
          <p className="mt-1 text-[13.5px] text-mute">Free for 14 days. You don&apos;t need a card.</p>
        </div>
        <Field label="Email" required hint="We'll send a sign-in link here." error={errors.email} valid={!check.email(email)}>
          <input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              edit("email", e.target.value);
            }}
            onBlur={() => blur("email", email)}
            placeholder="you@company.com"
            className={`${fieldInputClass} pr-9`}
          />
        </Field>
        <Field label="Username" aside={`${username.length}/20`} hint="Letters, numbers and dashes." error={errors.username} valid={!check.username(username)}>
          <input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            maxLength={20}
            onChange={(e) => {
              const v = e.target.value.replace(/[^a-z0-9-]/gi, "").toLowerCase();
              setUsername(v);
              edit("username", v);
            }}
            onBlur={() => blur("username", username)}
            placeholder="ada-lovelace"
            className={`${fieldInputClass} pr-9`}
          />
        </Field>
        <Field label="Company" aside="Optional">
          <input name="company" autoComplete="organization" placeholder="Astabyte" className={fieldInputClass} />
        </Field>
        <Button type="submit" variant={done ? "outline" : "accent"} className="mt-1 w-full">
          {done ? "✓ Account created" : "Create account"}
        </Button>
      </form>
    </div>
  );
}
```
