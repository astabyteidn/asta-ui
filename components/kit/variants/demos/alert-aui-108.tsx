"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { DetailsAlert } from "@/components/kit/variants/alert-aui-108";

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
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <div className="flex flex-wrap items-start justify-between gap-2 p-5 pb-0 sm:p-6 sm:pb-0">
          <div className="min-w-0">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">
              Deploy <span className="font-mono text-[13.5px]">1f9c2a7</span>
            </p>
            <p className="mt-0.5 text-[13px] text-mute">astabyte-web · production · 4 min ago</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
            Live
          </span>
        </div>
        <div className="flex flex-col gap-3 p-5 sm:p-6">
          <DetailsAlert
            tone="warning"
            title="The build passed with warnings"
            items={WARNINGS}
            defaultOpen
            actions={
              <>
                <Button
                  size="sm"
                  variant="solid"
                  onClick={() => {
                    setCopied(true);
                    navigator.clipboard?.writeText(WARNINGS.map((w) => `${w.title} (${w.meta})`).join("\n")).catch(() => {});
                    later(() => setCopied(false), 1600);
                  }}
                >
                  {copied ? "Copied" : "Copy warnings"}
                </Button>
                <Button size="sm" variant="ghost">
                  Open build log
                </Button>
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
                <Button
                  size="sm"
                  variant="outline"
                  loading={state === "checking"}
                  aria-busy={state === "checking"}
                  onClick={() => {
                    setState("checking");
                    later(() => setState("done"), 1400);
                  }}
                >
                  Check DNS again
                </Button>
              }
            />
          )}
          <div className="mt-1 grid grid-cols-3 gap-2">
            {[
              ["Build", "48 s"],
              ["Pages", "126"],
              ["Size", "1.8 MB"],
            ].map(([k, val]) => (
              <div key={k} className="rounded-[10px] bg-paper-2 px-3 py-2.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <p className="text-[12px] text-mute">{k}</p>
                <p className="mt-1 whitespace-nowrap text-[17px] font-medium leading-none tracking-[-0.02em] tabular-nums text-ink">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
