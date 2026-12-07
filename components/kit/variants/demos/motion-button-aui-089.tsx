"use client";

import { useState } from "react";
import { HoldConfirmButton } from "@/components/kit/variants/motion-button-aui-089";

const CARD = "rounded-[14px] bg-paper p-5 sm:p-6 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const WELL = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

const KEYS = [
  { id: "k1", name: "Production deploy", tail: "a91f", used: "Used 4 min ago", by: "Dimas Arya" },
  { id: "k2", name: "Staging CI", tail: "07cd", used: "Used yesterday", by: "Rani Putri" },
];

const KeyIcon = () => (
  <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="5.5" cy="10.5" r="2.5" />
    <path d="m7.3 8.7 5.2-5.2M10.5 5.5l1.5 1.5M12 4l1.5 1.5" />
  </svg>
);

export default function Demo() {
  const [keys, setKeys] = useState(KEYS);
  const [log, setLog] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[500px] space-y-3">
        <section className={CARD}>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">API keys</h3>
            <span className="text-[12px] text-mute tabular-nums">{keys.length} active</span>
          </div>
          <p className="mt-0.5 text-[13px] text-mute">Revoked keys stop working at once.</p>
          <ul className="mt-4 flex flex-col">
            {keys.map((k) => (
              <li key={k.id} className="flex min-h-[52px] items-center gap-3 border-b border-line py-2.5 last:border-0">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper-2 text-mute ${WELL}`}>
                  <KeyIcon />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-medium tracking-[-0.01em] text-ink">{k.name}</p>
                  <p className="truncate text-[12px] text-mute">
                    <span className="font-mono">ast_live_…{k.tail}</span>
                    <span className="hidden sm:inline"> · {k.by}</span> · {k.used}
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
            {keys.length === 0 && (
              <li className={`rounded-[10px] bg-paper-2 px-4 py-5 text-center text-[13px] text-mute ${WELL}`}>No active keys. Create one from Settings.</li>
            )}
          </ul>
        </section>

        <section className={CARD}>
          <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Delete workspace</h3>
          <p className="mt-1 text-pretty text-[13.5px] leading-relaxed text-ink-2">
            Removes <span className="font-mono text-[12.5px] text-ink">astabyte-staging</span>, its 12 projects and every file in them.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-5">
            <HoldConfirmButton duration={1600} holdingLabel="Keep holding…" doneLabel="Workspace deleted" onConfirm={() => setLog("Deleted astabyte-staging.")}>
              Hold to delete workspace
            </HoldConfirmButton>
            <span className="text-[12px] text-mute">
              Or hold <kbd className={`rounded-[5px] bg-paper-2 px-1.5 py-px font-sans text-[11px] text-ink-2 ${WELL}`}>Space</kbd>
            </span>
          </div>
        </section>
        <p aria-live="polite" className="min-h-[18px] text-center text-[12px] text-mute">
          {log}
        </p>
      </div>
    </div>
  );
}
