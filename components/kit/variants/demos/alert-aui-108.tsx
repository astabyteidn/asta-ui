"use client";

import { useEffect, useRef, useState } from "react";
import { DetailsAlert } from "@/components/kit/variants/alert-aui-108";

const BTN =
  "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium outline-none transition-[background-color,transform,opacity] duration-150 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50";
const SOLID = `${BTN} bg-ink text-paper hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))]`;
const QUIET = `${BTN} text-ink-2 hover:bg-[color-mix(in_srgb,var(--color-ink)_7%,transparent)] hover:text-ink`;

const WARNINGS = [
  { title: "hero-banner.png is 2.4 MB", detail: "Export it as WebP under 400 KB to keep the landing page fast.", meta: "public/lab" },
  { title: "Unused export PricingTableLegacy", detail: "Nothing imports it. Remove it or mark it as kept.", meta: "pricing.tsx:212" },
  { title: "NEXT_PUBLIC_MAPS_KEY is empty in Preview", detail: "Maps show a grey box on preview links until it is set.", meta: "env" },
];

const DOMAINS = [
  { title: "studio.astabyte.com", detail: "Waiting for the CNAME record. DNS can take up to an hour.", meta: "12 min" },
  { title: "docs.astabyte.com", detail: "Certificate is being issued.", meta: "3 min" },
];

export default function Demo() {
  const [state, setState] = useState<"idle" | "checking" | "done">("idle");
  const [copied, setCopied] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));

  return (
    <div className="flex min-h-[520px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Deploy 1f9c2a7</p>
            <p className="mt-0.5 text-[12.5px] text-mute">astabyte-web · production · 4 min ago</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-2.5 py-1 text-[12px] font-medium text-ink">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
            Live
          </span>
        </div>
        <div className="flex flex-col gap-3 p-4 sm:p-5">
          <DetailsAlert
            tone="warning"
            title="The build passed with warnings"
            items={WARNINGS}
            defaultOpen
            actions={
              <>
                <button
                  type="button"
                  className={SOLID}
                  onClick={() => {
                    setCopied(true);
                    navigator.clipboard?.writeText(WARNINGS.map((w) => `${w.title} (${w.meta})`).join("\n")).catch(() => {});
                    later(() => setCopied(false), 1600);
                  }}
                >
                  {copied ? "Copied" : "Copy warnings"}
                </button>
                <button type="button" className={QUIET}>
                  Open build log
                </button>
              </>
            }
          />
          {state === "done" ? (
            <DetailsAlert tone="success" title="Both domains are live" items={[]} dismissible />
          ) : (
            <DetailsAlert
              tone="info"
              title="Domains are still verifying"
              items={DOMAINS}
              actions={
                <button
                  type="button"
                  className={SOLID}
                  aria-busy={state === "checking"}
                  disabled={state === "checking"}
                  onClick={() => {
                    setState("checking");
                    later(() => setState("done"), 1400);
                  }}
                >
                  {state === "checking" ? "Checking DNS…" : "Check again"}
                </button>
              }
            />
          )}
          <div className="mt-1 grid grid-cols-3 gap-2 text-center">
            {[
              ["Build", "48 s"],
              ["Pages", "126"],
              ["Size", "1.8 MB"],
            ].map(([k, val]) => (
              <div key={k} className="rounded-[10px] bg-paper-2 px-2 py-2.5">
                <p className="text-[11.5px] text-mute">{k}</p>
                <p className="mt-0.5 text-[14px] font-medium tabular-nums text-ink">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
