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
import { Badge } from "@/components/astabyte/badge";
import { Button } from "@/components/astabyte/button";
import { Dialog } from "@/components/astabyte/dialog";
import { Field } from "@/components/astabyte/field";
import { Input } from "@/components/astabyte/input";

const NAME = "Marketing site";
const FACTS = [
  ["Domain", "astabyte.com"],
  ["Last deploy", "Today at 09:41"],
  ["Deploys this month", "12"],
];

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
    <div className="relative flex min-h-[460px] w-full items-center justify-center overflow-hidden rounded-xl p-4 sm:p-10">
      <section className="w-full max-w-md overflow-hidden rounded-xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)]">
        <header className="flex items-center gap-3 p-5 pb-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-brand text-[16px] font-medium text-on-brand">M</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15.5px] font-medium tracking-[-0.015em] text-ink">{NAME}</p>
            <p className="truncate text-[12.5px] text-mute">Project settings</p>
          </div>
          <Badge tone={deleted ? "neutral" : "accent"} dot>
            {deleted ? "Deleted" : "Live"}
          </Badge>
        </header>
        <dl className="px-5 pb-4">
          {FACTS.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-1.5 text-[13.5px]">
              <dt className="text-mute">{k}</dt>
              <dd className="tabular-nums text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center justify-between gap-4 bg-paper-2 px-5 py-4">
          <p className="text-[13px] leading-snug text-mute">{deleted ? "Deleted just now. You have 30 days to restore it." : "Take the site offline and remove its deploys."}</p>
          {deleted ? (
            <Button size="sm" variant="outline" onClick={() => setDeleted(false)}>
              Restore
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
              Delete
            </Button>
          )}
        </div>
      </section>

      <Dialog
        contained
        open={open}
        onOpenChange={close}
        title="Delete this project?"
        description="The site goes offline now. You can restore it for 30 days."
        footer={
          <>
            <Button variant="outline" onClick={() => close(false)}>
              Keep project
            </Button>
            <Button variant="accent" disabled={typed !== NAME} loading={busy} onClick={confirm}>
              Delete project
            </Button>
          </>
        }
      >
        <Field label="Project name" hint={`Type ${NAME} to confirm.`}>
          <Input
            data-autofocus
            name="confirm"
            placeholder={NAME}
            value={typed}
            state={typed === NAME ? "success" : "default"}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && typed === NAME && confirm()}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
          />
        </Field>
      </Dialog>
    </div>
  );
}
```
