"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/kit/button";
import { AvatarUploader } from "@/components/kit/variants/avatar-aui-093";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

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
      <div className={`w-full max-w-[520px] ${CARD}`}>
        <div className="p-5 pb-0 sm:p-6 sm:pb-0">
          <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Profile and workspace</p>
          <p className="mt-0.5 text-[13px] text-mute">How you and your team appear across Astabyte Studio.</p>
        </div>
        <div className="grid gap-3 p-5 sm:p-6">
          <div className="rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <AvatarUploader name="Rani Putri" onUpload={upload} />
          </div>
          <div className="rounded-[10px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <AvatarUploader name="Astabyte Studio" shape="square" maxSize={1024 * 1024} onUpload={upload} />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 sm:px-6">
          <p className="text-[12px] text-mute">Changes save as soon as an upload finishes.</p>
          <Button size="sm" variant="solid">
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
