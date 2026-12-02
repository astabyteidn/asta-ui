"use client";

import { useState } from "react";
import { SplitButton } from "@/components/kit/variants/button-aui-065";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const TARGETS: Record<string, string> = {
  preview: "a preview link",
  production: "production",
  schedule: "tonight at 22:00",
};

export default function Demo() {
  const [log, setLog] = useState<string[]>(["Built main · 4f2c1a9 · 38 s"]);
  const push = (line: string) => setLog((l) => [line, ...l].slice(0, 3));

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[480px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex flex-wrap items-start justify-between gap-4 p-5">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-mute">astabyte-web</p>
            <p className="mt-1 text-[17px] font-medium tracking-[-0.02em] text-ink">Ready to deploy</p>
            <p className="mt-1 text-[13px] text-mute">main · “Add yearly plans to pricing”</p>
          </div>
          <SplitButton
            icon={icon("M8 13V3M4 7l4-4 4 4")}
            onAction={() => push("Deploying main to staging…")}
            onSelect={(id) => push(id === "schedule" ? `Deploy scheduled for ${TARGETS[id]}` : `Deploying main to ${TARGETS[id]}…`)}
            menuLabel="More deploy options"
            items={[
              { id: "preview", label: "Deploy to preview", hint: "A private link for review", icon: icon("M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z") },
              { id: "production", label: "Deploy to production", hint: "Goes live for everyone", icon: icon("M8 1.5 13.5 4v4c0 3-2.4 5.4-5.5 6.5C4.9 13.4 2.5 11 2.5 8V4z") },
              { id: "schedule", label: "Schedule deploy", hint: "Tonight at 22:00", icon: icon("M8 4.5V8l2.5 1.5M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z") },
              { id: "rollback", label: "Roll back", hint: "No earlier build yet", disabled: true, icon: icon("M3 8a5 5 0 1 0 1.5-3.5M3 3v2.5h2.5") },
            ]}
          >
            Deploy
          </SplitButton>
        </div>
        <ul className="space-y-2 border-t border-line px-5 py-4" aria-live="polite">
          {log.map((l, i) => (
            <li key={`${l}-${log.length - i}`} className={i ? "text-[12.5px] text-mute" : "text-[13px] text-ink"}>
              {l}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-4">
          <span className="mr-auto text-[12.5px] text-mute">Other tones</span>
          <SplitButton tone="outline" menuLabel="More export options" items={[{ id: "csv", label: "Export as CSV" }, { id: "pdf", label: "Export as PDF" }]} onAction={() => push("Exported usage.json")} onSelect={(id) => push(`Exported usage.${id}`)}>
            Export
          </SplitButton>
          <SplitButton tone="dark" menuLabel="More save options" items={[{ id: "draft", label: "Save as draft" }, { id: "template", label: "Save as template" }]} onAction={() => push("Saved changes")} onSelect={(id) => push(id === "draft" ? "Saved as draft" : "Saved as template")}>
            Save
          </SplitButton>
        </div>
      </div>
    </div>
  );
}
