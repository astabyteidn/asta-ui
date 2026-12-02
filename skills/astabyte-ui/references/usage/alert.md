# Alert (`alert`)

Install: `pnpm dlx asta-ui@latest add alert`. Import from `@/components/astabyte/alert`. Page: https://ui.astabyte.com/alert

## API

```tsx
export type AlertTone = "info" | "success" | "warning" | "neutral";

export interface AlertProps {
  tone?: AlertTone;
  title?: ReactNode;
  /** The message. */
  children?: ReactNode;
  /** A button or link shown under the message. */
  action?: ReactNode;
  /** Replace the icon, or pass `false` to hide it. */
  icon?: ReactNode | false;
  /** Show a close button. */
  dismissible?: boolean;
  /** Called when the close button is pressed. */
  onDismiss?: () => void;
  /** Called once the alert has faded and collapsed. */
  onExited?: () => void;
  /** Controlled visibility. Set it to false to play the exit. */
  open?: boolean;
  className?: string;
}

export function Alert({ tone = "info", title, children, action, icon, dismissible, onDismiss, onExited, open, className }: AlertProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Alert } from "@/components/astabyte/alert";

const link = "text-[13px] font-medium text-brand outline-none underline-offset-4 hover:underline focus-visible:underline";

export default function AlertDemo() {
  const [key, setKey] = useState(0);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div key={key} className="flex w-full max-w-md flex-col gap-3">
        <Alert tone="info" title="New billing dashboard" dismissible>
          Invoices and receipts now live in one place.
        </Alert>
        <Alert
          tone="warning"
          title="Your card expires next week"
          action={
            <button type="button" className={link}>
              Update card
            </button>
          }
        >
          Update it before 1 December to keep your plan running.
        </Alert>
        <Alert tone="success" dismissible>
          Domain verified. Emails now send from hello@astabyte.com.
        </Alert>
        <Alert tone="neutral">Read-only access. Ask an admin to make changes.</Alert>
        <button type="button" onClick={() => setKey((k) => k + 1)} className="mt-3 self-center text-[12.5px] text-mute outline-none hover:text-ink focus-visible:text-ink">
          Dismiss one, then reset
        </button>
      </div>
    </div>
  );
}
```
