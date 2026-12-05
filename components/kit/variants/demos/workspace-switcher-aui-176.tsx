"use client";

import { useState } from "react";
import { ProjectSwitcher } from "@/components/kit/variants/workspace-switcher-aui-176";

const STATS: Record<string, { visits: string; deploys: string; status: string }> = {
  web: { visits: "48.210", deploys: "126", status: "Ready" },
  api: { visits: "1,2 jt requests", deploys: "311", status: "Ready" },
  canvas: { visits: "3.904", deploys: "58", status: "Building" },
  folio: { visits: "912", deploys: "14", status: "Ready" },
  shop: { visits: "2.377", deploys: "22", status: "Failed" },
  order: { visits: "15.660", deploys: "73", status: "Ready" },
};

export default function Demo() {
  const [cur, setCur] = useState({ team: "astabyte", project: "web" });
  const [note, setNote] = useState("");
  const s = STATS[cur.project];
  return (
    <div className="flex min-h-[460px] w-full items-start justify-center p-5 sm:p-8">
      <div className="w-full max-w-[680px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.28)]">
        <header className="flex h-14 items-center gap-3 border-b border-line px-3">
          <span aria-hidden className="grid size-7 place-items-center rounded-[7px] bg-brand text-[12px] font-medium text-on-brand">
            A
          </span>
          <ProjectSwitcher value={cur} onChange={setCur} onCreateProject={(t) => setNote(`New project in ${t}: this demo doesn't create it.`)} />
        </header>
        <div className="p-5">
          <p className="text-[12.5px] text-mute">Overview</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {[
              ["Visits, 7 days", s.visits],
              ["Deploys", s.deploys],
              ["Latest deploy", s.status === "Ready" ? "✓ Ready" : s.status === "Failed" ? "✕ Failed" : "… Building"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-[10px] bg-paper-2/70 p-3">
                <p className="text-[12px] text-mute">{k}</p>
                <p className="mt-1 text-[16px] tabular-nums text-ink">{v}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 min-h-[20px] text-[12.5px] text-mute" aria-live="polite">
            {note || "Open either half of the breadcrumb. Hover a team to preview its projects."}
          </p>
        </div>
      </div>
    </div>
  );
}
