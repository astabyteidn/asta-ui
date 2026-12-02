# Dialog (`dialog`)

Install: `pnpm dlx asta-ui@latest add dialog`. Import from `@/components/astabyte/dialog`. Page: https://ui.astabyte.com/dialog

## API

```tsx
export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons row at the bottom. */
  footer?: ReactNode;
  /** Keep the overlay inside the nearest positioned parent instead of the whole viewport. */
  contained?: boolean;
  className?: string;
}

export function Dialog({ open, onOpenChange, title, description, children, footer, contained = false, className }: DialogProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/astabyte/button";
import { Dialog } from "@/components/astabyte/dialog";

const NAME = "astabyte-web";

export default function DialogDemo() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const close = (v: boolean) => {
    setOpen(v);
    if (!v) setTyped("");
  };
  const confirm = () => {
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setDeleted(true);
      close(false);
    }, 900);
  };

  return (
    <div className="relative flex min-h-[420px] w-full flex-col items-center justify-center gap-4 overflow-hidden p-6 sm:p-10">
      <div className="flex w-full max-w-sm items-center justify-between gap-4 rounded-xl bg-paper p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
        <div className="min-w-0">
          <p className={`truncate font-mono text-[13px] ${deleted ? "text-mute line-through" : "text-ink"}`}>{NAME}</p>
          <p className="mt-0.5 text-[12px] text-mute">{deleted ? "Deleted just now" : "Production · 12 deploys"}</p>
        </div>
        {deleted ? (
          <Button size="sm" variant="soft" onClick={() => setDeleted(false)}>
            Restore
          </Button>
        ) : (
          <Button size="sm" variant="outline" className="text-ink" onClick={() => setOpen(true)}>
            Delete
          </Button>
        )}
      </div>

      <Dialog
        contained
        open={open}
        onOpenChange={close}
        title="Delete this project?"
        description="This removes every deploy and domain. It cannot be undone."
        footer={
          <>
            <Button variant="outline" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={typed !== NAME} loading={busy} onClick={confirm}>
              Delete project
            </Button>
          </>
        }
      >
        <label className="block text-[13px] text-ink-2">
          Type <span className="font-mono text-ink">{NAME}</span> to confirm
          <input
            data-autofocus
            name="confirm"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && typed === NAME && confirm()}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
            className="mt-2 h-10 w-full rounded-lg bg-paper px-3 font-mono text-[16px] sm:text-[13px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-shadow focus:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]"
          />
        </label>
      </Dialog>
      <p className="text-[12px] text-mute">Tab stays inside the dialog · Esc closes it</p>
    </div>
  );
}
```
