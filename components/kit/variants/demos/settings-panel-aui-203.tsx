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
        <p className="text-[12.5px] text-mute">Settings · Rani Putri · rani@astabyte.com</p>
        <NotificationMatrix onSave={save} />
      </div>
    </div>
  );
}
