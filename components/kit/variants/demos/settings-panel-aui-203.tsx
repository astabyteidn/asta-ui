"use client";

import { useRef } from "react";
import { NotificationMatrix } from "@/components/kit/variants/settings-panel-aui-203";

export default function Demo() {
  const saves = useRef(0);
  // Every fourth save fails, to show the cell going back.
  const save = () => new Promise<void>((resolve, reject) => setTimeout(() => (++saves.current % 4 === 0 ? reject(new Error("offline")) : resolve()), 600));

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[600px] flex-col gap-2">
        <div className="flex items-center gap-2.5 px-1 pb-1">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper text-[11px] font-medium text-ink-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">RP</span>
          <p className="min-w-0 text-[12.5px] leading-tight">
            <span className="block font-medium text-ink">Rani Putri</span>
            <span className="block truncate text-mute">rani@astabyte.com · Astabyte Studio</span>
          </p>
        </div>
        <NotificationMatrix onSave={save} />
      </div>
    </div>
  );
}
