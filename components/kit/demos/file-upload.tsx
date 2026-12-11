"use client";

import { useState } from "react";
import { FileUpload } from "@/components/kit/file-upload";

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
