"use client";

import { useEffect, useRef } from "react";
import { AvatarUploader } from "@/components/kit/variants/avatar-aui-093";

export default function Demo() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // A fake upload that reports progress in steps.
  const upload = (_: File, set: (p: number) => void) =>
    new Promise<void>((resolve) => {
      [0.18, 0.42, 0.66, 0.88, 1].forEach((p, i) => timers.current.push(setTimeout(() => (set(p), p === 1 && resolve()), 260 * (i + 1))));
    });

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line px-5 py-4">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Account</p>
          <p className="text-[12.5px] text-mute">How you appear to people in Astabyte Studio.</p>
        </div>
        <div className="grid gap-6 p-5">
          <AvatarUploader name="Rani Putri" onUpload={upload} />
          <div className="h-px bg-line" />
          <AvatarUploader name="Astabyte Studio" shape="square" maxSize={1024 * 1024} onUpload={upload} />
        </div>
      </div>
    </div>
  );
}
