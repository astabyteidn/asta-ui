"use client";

import { useState } from "react";
import { SecurityCheckup } from "@/components/kit/variants/security-settings-aui-075";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [tries, setTries] = useState(0);
  const [log, setLog] = useState("Fix the open steps. Adding a passkey fails once, to show the error.");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <SecurityCheckup
        onFix={async (id) => {
          await wait(850);
          if (id === "passkey" && tries === 0) {
            setTries(1);
            throw new Error("Your browser cancelled the passkey prompt. Try again.");
          }
          setLog(id === "2fa" ? "Two-factor is on for rani@astabyte.com." : id === "sessions" ? "Signed out of 2 old sessions." : "Passkey “MacBook Air” added.");
        }}
        onComplete={() => setLog("All steps done. Score 100.")}
      />
      <p className="min-h-[20px] text-center text-[12.5px] text-mute" aria-live="polite">
        {log}
      </p>
    </div>
  );
}
