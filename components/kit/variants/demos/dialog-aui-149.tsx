"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { TypeConfirmDialog } from "@/components/kit/variants/dialog-aui-149";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";
const WELL = "rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

const ROWS = [
  { k: "Framework", v: "Next.js 16" },
  { k: "Region", v: "Jakarta (cgk1)" },
  { k: "Deployments", v: "41" },
  { k: "Last deploy", v: "2 Dec, 14:08" },
];

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [fail, setFail] = useState(false);
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <section className={`w-full max-w-[520px] ${CARD} p-5 sm:p-6`}>
        <header className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden className={`grid h-9 w-9 shrink-0 place-items-center ${WELL} text-[12px] font-medium text-ink`}>
              as
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">astabyte-staging</h3>
              <p className="truncate text-[13px] text-mute">staging.astabyte.com</p>
            </div>
          </div>
          <span
            className={
              deleted
                ? "shrink-0 rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium text-mute shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"
                : "inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand"
            }
          >
            {!deleted && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />}
            {deleted ? "Deleted" : "Live"}
          </span>
        </header>

        <dl className={`mt-5 grid grid-cols-2 gap-y-1 overflow-hidden ${WELL}`}>
          {ROWS.map((r) => (
            <div key={r.k} className="px-3.5 py-3">
              <dt className="text-[12px] text-mute">{r.k}</dt>
              <dd className={`mt-0.5 truncate text-[13.5px] font-medium tabular-nums tracking-[-0.01em] ${deleted ? "text-mute" : "text-ink"}`}>{deleted && r.k === "Deployments" ? "0" : r.v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 border-t border-line pt-5">
          <p className="text-[12px] font-medium text-mute">Danger zone</p>
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium tracking-[-0.01em] text-ink">{deleted ? "Project deleted" : "Delete this project"}</p>
              <p className="text-pretty text-[13px] leading-relaxed text-mute">
                {deleted ? "The domain frees up tomorrow." : "Removes all 41 deployments and every environment variable."}
              </p>
            </div>
            {deleted ? (
              <Button variant="outline" size="sm" onClick={() => setDeleted(false)} className="self-start sm:self-auto">
                Reset demo
              </Button>
            ) : (
              <Button variant="danger" size="sm" onClick={() => setOpen(true)} className="self-start sm:self-auto">
                Delete project
              </Button>
            )}
          </div>
          {!deleted && (
            <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 text-[12px] text-mute">
              <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-3.5 w-3.5 accent-[var(--color-brand)]" />
              Simulate a failed delete
            </label>
          )}
        </div>
      </section>

      <TypeConfirmDialog
        open={open}
        onOpenChange={setOpen}
        confirmText="astabyte-staging"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 1200));
          if (fail) throw new Error("A deploy is still running. Wait for it to finish, then delete again.");
          setDeleted(true);
        }}
      />
    </div>
  );
}
