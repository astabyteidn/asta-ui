"use client";

import { useState } from "react";
import { ShortcutRecorder } from "@/components/kit/variants/kbd-aui-096";

export default function Demo() {
  const [saved, setSaved] = useState(0);
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <ShortcutRecorder title="Invoices shortcuts" onChange={() => setSaved((n) => n + 1)} />
      <p className="text-center text-[12.5px] text-mute" aria-live="polite">
        {saved ? `Saved to your Astabyte profile · ${saved} change${saved > 1 ? "s" : ""}` : "Try ⌘ B on “Export to CSV” to see a clash."}
      </p>
    </div>
  );
}
