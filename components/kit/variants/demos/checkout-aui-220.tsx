"use client";

import { useState } from "react";
import { SeatUpgrade } from "@/components/kit/variants/checkout-aui-220";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [run, setRun] = useState(0);
  const [tries, setTries] = useState(0);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <SeatUpgrade
        key={run}
        onConfirm={async () => {
          await wait(1200);
          // The first attempt is declined so the error state can be seen; the retry goes through.
          setTries((t) => t + 1);
          if (tries === 0) throw new Error("declined");
        }}
        onCancel={() => setNote("You'd go back to Billing here.")}
      />
      <div className="flex min-h-[20px] items-center gap-3 text-[12.5px] text-mute">
        <span aria-live="polite">{note || "The first try is declined on purpose."}</span>
        <button
          type="button"
          onClick={() => {
            setRun((r) => r + 1);
            setTries(0);
            setNote("");
          }}
          className="rounded-[4px] font-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          Start over
        </button>
      </div>
    </div>
  );
}
