"use client";

import { useState } from "react";
import { CookiePreferenceCenter } from "@/components/kit/variants/cookie-consent-aui-190";

export default function Demo() {
  const [fail, setFail] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <CookiePreferenceCenter
        title="Privacy · Cookies"
        value={{ preferences: true, analytics: true }}
        savedAt="28 Nov 2026, 09:12"
        onSave={async () => {
          await new Promise((r) => setTimeout(r, 800));
          if (fail) throw new Error("blocked");
        }}
      />
      <label className="flex h-9 cursor-pointer items-center gap-2 rounded-[8px] px-2 text-[12px] text-mute transition-[background-color] duration-150 hover:bg-paper-2/70">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
        Make the next save fail
      </label>
    </div>
  );
}
