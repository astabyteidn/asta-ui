"use client";

import { useState } from "react";
import { ShortcutSheet, type ShortcutPlatform } from "@/components/kit/variants/kbd-aui-095";

export default function Demo() {
  const [os, setOs] = useState<ShortcutPlatform>("mac");
  return (
    <div className="flex min-h-[460px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <ShortcutSheet platform={os} onPlatformChange={setOs} title="Astabyte shortcuts" />
      <p className="text-center text-[12.5px] text-mute" aria-live="polite">
        Showing keys for {os === "mac" ? "Mac" : "Windows and Linux"}. Type “archive” or “K” to filter.
      </p>
    </div>
  );
}
