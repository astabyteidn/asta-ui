"use client";

import { useState } from "react";
import { IssuePeek, type IssueSummary } from "@/components/kit/variants/hover-card-aui-170";

const A: IssueSummary = {
  key: "AST-482",
  title: "Export dialog freezes on Safari when the canvas has video layers",
  status: "in-progress",
  priority: "high",
  assignee: { name: "Rani Putri", initials: "RP" },
  labels: ["Bug", "Canvas", "Safari"],
  updated: "Updated 2h ago",
  href: "#AST-482",
};
const B: IssueSummary = {
  key: "AST-497",
  title: "Render queue retries failed jobs twice before giving up",
  status: "in-review",
  priority: "medium",
  labels: ["Backend"],
  updated: "Updated yesterday",
  href: "#AST-497",
};

export default function Demo() {
  const [b, setB] = useState(B);
  const [log, setLog] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            DA
          </span>
          <div>
            <p className="text-[13.5px] font-medium tracking-[-0.005em] text-ink">Dimas Arya</p>
            <p className="text-[12px] tabular-nums text-mute">#canvas-team · 10:42</p>
          </div>
        </div>
        <p className="mt-3 text-pretty text-[14px] leading-[1.8] text-ink-2">
          Shipping 0.18 is blocked on <IssuePeek issue={A} /> for now. The fix for <IssuePeek issue={b} onAssignToMe={(k) => {
            setB((x) => ({ ...x, assignee: { name: "Nadia Lestari", initials: "NL" } }));
            setLog(`You now own ${k}.`);
          }} /> is ready for review if anyone has ten minutes.
        </p>
        <p aria-live="polite" className="mt-5 min-h-[18px] border-t border-line pt-4 text-[12.5px] text-mute">
          {log || "Hover a reference to peek. Click or tap it to pin the card."}
        </p>
      </div>
    </div>
  );
}
