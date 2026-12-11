# File upload (`file-upload`)

Install: `pnpm dlx asta-ui@latest add file-upload`. Import from `@/components/astabyte/file-upload`. Page: https://ui.astabyte.com/file-upload

## API

```tsx
export interface UploadItem {
  id: string;
  file: File;
  /** 0 to 1. */
  progress: number;
  status: "uploading" | "done" | "error";
}

export interface FileUploadProps {
  /** Same format as the input's `accept`: "image/*", "application/pdf", ".csv". */
  accept?: string;
  /** Largest file in bytes. */
  maxSize?: number;
  maxFiles?: number;
  multiple?: boolean;
  /**
   * Upload one file and report progress (0–1) as you go. Throw to mark it failed. Without it, files are
   * added as done straight away. The signal aborts when the row is removed or replaced.
   */
  onUpload?: (file: File, setProgress: (progress: number) => void, signal: AbortSignal) => Promise<void>;
  /** Called with every file that finished uploading, whenever that list changes. */
  onChange?: (files: File[]) => void;
  /** Main line in the drop zone. */
  label?: ReactNode;
  /** Small line under it. Defaults to the accepted types and size limit. */
  hint?: ReactNode;
  disabled?: boolean;
  className?: string;
}

export const formatBytes

export function FileUpload({ accept, maxSize, maxFiles, multiple = true, onUpload, onChange, label, hint, disabled, className }: FileUploadProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { FileUpload } from "@/components/astabyte/file-upload";

// No network here: progress is faked with uneven ticks, like a real upload.
const fakeUpload = (file: File, setProgress: (p: number) => void) =>
  new Promise<void>((resolve) => {
    let p = 0;
    const speed = Math.max(0.04, Math.min(0.22, 400_000 / Math.max(file.size, 1)));
    const tick = () => {
      p = Math.min(1, p + speed * (0.4 + Math.random()));
      setProgress(p);
      if (p >= 1) resolve();
      else setTimeout(tick, 120 + Math.random() * 160);
    };
    setTimeout(tick, 200);
  });

export default function FileUploadDemo() {
  const [count, setCount] = useState(0);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-10">
      <div className="w-full max-w-md rounded-2xl bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.2)] p-5 sm:p-6">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <p className="text-[16px] font-medium tracking-[-0.015em] text-ink">Brand assets</p>
          <p className="text-[12.5px] tabular-nums text-mute">{count} of 5</p>
        </div>
        <FileUpload accept="image/png,image/jpeg,image/svg+xml,application/pdf" maxSize={5 * 1024 * 1024} maxFiles={5} hint="PNG, JPG, SVG or PDF, up to 5 MB" onUpload={fakeUpload} onChange={(files) => setCount(files.length)} />
        <p className="mt-3 text-[12.5px] text-mute">Your files stay on this device.</p>
      </div>
    </div>
  );
}
```
