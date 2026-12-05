"use client";

import { useState } from "react";
import { SignInActivity } from "@/components/kit/variants/security-settings-aui-076";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [note, setNote] = useState("Answer “Was this you?” on the flagged rows.");
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <SignInActivity
        onConfirm={(id) => setNote(`Thanks. We'll remember that device (${id}).`)}
        onSecure={async () => {
          await wait(1100);
          setNote("Signed out 3 sessions. We emailed dimas@astabyte.com a link to set a new password.");
        }}
      />
      <p className="min-h-[20px] max-w-[560px] text-center text-[12.5px] text-mute" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
