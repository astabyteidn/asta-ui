"use client";

import { useState } from "react";
import { PaySheet } from "@/components/kit/variants/checkout-aui-219";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [run, setRun] = useState(0);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <PaySheet
        key={run}
        onPay={async (methodId) => {
          await wait(1300);
          // The e-wallet is declined in this demo so the error state can be seen.
          if (methodId === "wallet") throw new Error("declined");
        }}
        onChangeAddress={() => setNote("The address book would open here.")}
        onClose={() => setNote("The sheet would close here.")}
      />
      <div className="flex min-h-[20px] items-center gap-3 text-[12.5px] text-mute">
        <span aria-live="polite">{note || "Pick E-wallet to see a declined payment."}</span>
        <button type="button" onClick={() => setRun((r) => r + 1)} className="rounded-[4px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50">
          Start over
        </button>
      </div>
    </div>
  );
}
