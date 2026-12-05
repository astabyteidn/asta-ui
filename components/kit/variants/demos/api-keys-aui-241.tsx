"use client";

import { useRef, useState } from "react";
import { ApiKeyRotate } from "@/components/kit/variants/api-keys-aui-241";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");

export default function Demo() {
  const [note, setNote] = useState("Rotate the key. The first try fails on purpose.");
  const tries = useRef(0);

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <ApiKeyRotate
        lastUsed="3 min ago from 103.28.12.4"
        onRotate={async (grace) => {
          await wait(900);
          if (tries.current++ === 0) throw new Error("The key service timed out. Your current secret still works, try again.");
          setNote(grace ? `Rotated with ${grace} h of overlap.` : "Rotated. The old secret stopped right away.");
          return { secret: `ak_live_${hex(16)}` };
        }}
        onRevokeOld={async () => {
          await wait(600);
          setNote("Old secret revoked early.");
        }}
      />
      <p className="text-center text-[12.5px] text-mute" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
