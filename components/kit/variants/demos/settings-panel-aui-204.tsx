"use client";

import { useState } from "react";
import { DangerZoneSettings } from "@/components/kit/variants/settings-panel-aui-204";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [round, setRound] = useState(0);
  const [tries, setTries] = useState(0);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[600px] flex-col gap-3">
        <DangerZoneSettings
          key={round}
          // The first transfer fails, to show the server's message in place.
          onTransfer={async () => {
            await wait(800);
            setTries((t) => t + 1);
            if (tries === 0) throw new Error("Dimas hasn't confirmed his email yet. Ask him to check his inbox, then try again.");
          }}
          onArchive={() => wait(700)}
          onDelete={() => wait(1000)}
        />
        <button
          type="button"
          onClick={() => (setRound(round + 1), setTries(0))}
          className="self-center rounded-[6px] px-2 py-1 text-[12.5px] text-mute outline-none transition-[color] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
        >
          Reset demo
        </button>
      </div>
    </div>
  );
}
