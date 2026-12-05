"use client";

import { BetaOptIn } from "@/components/kit/variants/feature-flags-aui-080";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <BetaOptIn
        defaultValue={["ai-summary"]}
        onToggle={async (id) => {
          await wait(600);
          // Offline editing isn't ready for this workspace yet, so saving it fails and the switch flips back.
          if (id === "offline") throw new Error("not available");
        }}
      />
    </div>
  );
}
