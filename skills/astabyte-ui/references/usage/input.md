# Input (`input`)

Install: `pnpm dlx asta-ui@latest add input`. Import from `@/components/astabyte/input`. Page: https://ui.astabyte.com/input

## API

```tsx
export type InputState = "default" | "error" | "success";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: InputSize;
  state?: InputState;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  /** Shows a clear button while there is text. */
  clearable?: boolean;
  /** Extra classes for the outer frame. */
  className?: string;
  inputClassName?: string;
}

export function Input({ size = "md", state = "default", iconLeft, iconRight, clearable, className, inputClassName, ...rest }: InputProps)

export function PasswordInput(props: Omit<InputProps, "type" | "iconRight">)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Input, PasswordInput } from "@/components/astabyte/input";

const Search = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="10.75" cy="10.75" r="6.75" />
    <path d="m15.75 15.75 4.75 4.75" />
  </svg>
);
const Mail = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m3.5 7.5 8.5 5.75 8.5-5.75" />
  </svg>
);

export default function InputDemo() {
  const [email, setEmail] = useState("hello@astabyte");
  // The error shows after blur (the prefilled value counts as blurred). A fix clears it while typing.
  const [checked, setChecked] = useState(true);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const wrong = checked && !!email && !valid;

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-sm flex-col gap-4">
        <Input type="search" name="q" autoComplete="off" iconLeft={<Search />} placeholder="Search components…" clearable defaultValue="Navbar" aria-label="Search" />
        <div className="flex flex-col gap-1.5">
          <Input
            iconLeft={<Mail />}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.target.value)) setChecked(false);
            }}
            onBlur={() => setChecked(true)}
            state={wrong ? "error" : valid ? "success" : "default"}
            placeholder="you@company.com"
            aria-label="Email"
            aria-describedby="email-hint"
          />
          <p id="email-hint" className={`text-[12.5px] ${wrong ? "text-ink" : "text-mute"}`}>
            {wrong ? "Enter an email like name@company.com." : valid ? "Looks good." : "We’ll never share it."}
          </p>
        </div>
        <PasswordInput placeholder="Enter your password…" defaultValue="correct-horse" aria-label="Password" />
        <div className="flex gap-2">
          <Input size="sm" placeholder="Small…" aria-label="Small" />
          <Input size="sm" placeholder="Disabled…" disabled aria-label="Disabled" />
        </div>
        <Input size="lg" placeholder="Large…" aria-label="Large" />
      </div>
    </div>
  );
}
```
