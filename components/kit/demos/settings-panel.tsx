"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { SettingsPanel, type Settings, type SettingsPanelHandle } from "@/components/kit/settings-panel";

const INITIAL: Settings = {
  name: "Rani Pratama",
  email: "rani@studio.dev",
  notify: { product: true, mentions: true, digest: false },
  theme: "system",
  language: "English",
};

export default function SettingsPanelDemo() {
  const panel = useRef<SettingsPanelHandle>(null);
  const [note, setNote] = useState("");

  return (
    <div className="relative flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-4 sm:p-8">
      <div className="flex w-full max-w-[520px] items-center justify-between px-1">
        <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Settings</p>
        {/* A fake navigation: blocked (and the save bar shakes) while there are unsaved changes. */}
        <Button size="sm" variant="ghost" className="-mr-2" onClick={() => setNote(panel.current?.requestLeave() ? "Left the page" : "Save or reset first")}>
          ← Back to dashboard
        </Button>
      </div>
      <SettingsPanel ref={panel} initial={INITIAL} onSave={() => new Promise((r) => setTimeout(r, 900))} />
      <p className="h-4 text-[12.5px] text-mute" aria-live="polite">
        {note || "Change anything and the save bar slides up."}
      </p>
    </div>
  );
}
