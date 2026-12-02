# Sign-in card (`sign-in`)

Install: `pnpm dlx asta-ui@latest add sign-in`. Import from `@/components/astabyte/sign-in`. Page: https://ui.astabyte.com/sign-in

## API

```tsx
export interface SignInCardProps {
  title?: string;
  subtitle?: string;
  /** Called with the credentials; resolve to finish, reject (with a message) to show an error. */
  onSubmit?: (data: { email: string; password: string }) => Promise<void>;
  onSocial?: (provider: "google" | "github") => void;
  className?: string;
}

export function SignInCard({ title = "Welcome back", subtitle = "Sign in to continue to your workspace.", onSubmit, onSocial, className }: SignInCardProps)
```

## Example

```tsx
"use client";

import { SignInCard } from "@/components/astabyte/sign-in";

export default function SignInDemo() {
  return (
    <div className="relative flex min-h-[420px] w-full items-center justify-center p-4 sm:p-8">
      <SignInCard
        title="Welcome back"
        subtitle="Sign in to continue to your workspace."
        // Pretend to call the API. Reject with an Error to show a message above the button.
        onSubmit={() => new Promise((resolve) => setTimeout(resolve, 1300))}
      />
    </div>
  );
}
```
