# Textarea (`textarea`)

Install: `pnpm dlx asta-ui@latest add textarea`. Import from `@/components/astabyte/textarea`. Page: https://ui.astabyte.com/textarea

## API

```tsx
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Soft character limit: the counter warns near it and turns red past it. */
  limit?: number;
  /** Grow with the content up to this many rows (then scroll). */
  maxRows?: number;
  className?: string;
}

export function Textarea({ limit, maxRows = 10, rows = 3, className, ...rest }: TextareaProps)
```

## Example

```tsx
"use client";

import { Textarea } from "@/components/astabyte/textarea";

export default function TextareaDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-6 sm:p-10">
      <div className="flex w-full max-w-md flex-col gap-2">
        <label htmlFor="brief" className="text-[13px] font-medium text-ink">
          Project brief
        </label>
        <Textarea
          id="brief"
          name="brief"
          limit={160}
          maxRows={8}
          placeholder="Describe what you're building and who it's for…"
          defaultValue="A booking app for small climbing gyms. Members reserve a slot, staff see who's coming. It should feel quick on a phone."
        />
        <p className="text-[12.5px] text-mute">It grows as you type. Keep it under 160 characters.</p>
      </div>
    </div>
  );
}
```
