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
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <div className="flex items-center gap-2.5">
          <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-paper">
            DA
          </span>
          <div>
            <p className="text-[13.5px] font-medium text-ink">Dimas Arya</p>
            <p className="text-[12px] text-mute">#canvas-team · 10:42</p>
          </div>
        </div>
        <p className="mt-3 text-[14px] leading-[1.75] text-ink-2">
          Shipping 0.18 is blocked on <IssuePeek issue={A} /> for now. The fix for <IssuePeek issue={b} onAssignToMe={(k) => {
            setB((x) => ({ ...x, assignee: { name: "Nadia Lestari", initials: "NL" } }));
            setLog(`You now own ${k}.`);
          }} /> is ready for review if anyone has ten minutes.
        </p>
        <p aria-live="polite" className="mt-4 min-h-[18px] text-[12.5px] text-mute">
          {log || "Hover a reference to peek. Click or tap it to pin the card."}
        </p>
      </div>
    </div>
  );
}
