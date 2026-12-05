"use client";

import { useState } from "react";
import { PaySheet } from "@/components/kit/variants/checkout-aui-219";
import { Button } from "@/components/kit/button";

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
      <div className="flex min-h-[28px] flex-wrap items-center justify-center gap-2 text-[12.5px] text-mute">
        <span aria-live="polite" className="text-pretty">{note || "Pick E-wallet to see a declined payment."}</span>
        <Button variant="ghost" size="xs" onClick={() => setRun((r) => r + 1)}>
          Start over
        </Button>
      </div>
    </div>
  );
}
