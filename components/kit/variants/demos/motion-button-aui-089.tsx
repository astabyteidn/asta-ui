"use client";

import { useState } from "react";
import { HoldConfirmButton } from "@/components/kit/variants/motion-button-aui-089";

const KEYS = [
  { id: "k1", name: "Production deploy", tail: "a91f", used: "Used 4 minutes ago" },
  { id: "k2", name: "Staging CI", tail: "07cd", used: "Used yesterday" },
];

export default function Demo() {
  const [keys, setKeys] = useState(KEYS);
  const [log, setLog] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] space-y-4">
        <section className="rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
          <h3 className="text-[15px] font-medium text-ink">API keys</h3>
          <p className="mt-0.5 text-[12.5px] text-mute">Revoked keys stop working at once.</p>
          <ul className="mt-3 divide-y divide-line">
            {keys.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-medium text-ink">{k.name}</p>
                  <p className="text-[12.5px] text-mute">
                    <span className="font-mono">ast_live_…{k.tail}</span> · {k.used}
                  </p>
                </div>
                <HoldConfirmButton
                  size="sm"
                  duration={900}
                  holdingLabel="Revoking…"
                  doneLabel="Revoked"
                  onConfirm={() => {
                    setLog(`Revoked “${k.name}”.`);
                    setTimeout(() => setKeys((all) => all.filter((x) => x.id !== k.id)), 700);
                  }}
                >
                  Hold to revoke
                </HoldConfirmButton>
              </li>
            ))}
            {keys.length === 0 && <li className="py-3 text-[13px] text-mute">No active keys. Create one from Settings.</li>}
          </ul>
        </section>

        <section className="rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
          <h3 className="text-[15px] font-medium text-ink">Delete workspace</h3>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">
            Removes <span className="font-medium text-ink">astabyte-staging</span>, its 12 projects and every file in them.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <HoldConfirmButton duration={1600} holdingLabel="Keep holding to delete…" doneLabel="Workspace deleted" onConfirm={() => setLog("Deleted astabyte-staging.")}>
              Hold to delete workspace
            </HoldConfirmButton>
            <span className="text-[12.5px] text-mute">Works with Space or Enter too.</span>
          </div>
        </section>
        <p aria-live="polite" className="min-h-[18px] text-center text-[12.5px] text-mute">
          {log}
        </p>
      </div>
    </div>
  );
}
