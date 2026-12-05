"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { TypeConfirmDialog } from "@/components/kit/variants/dialog-aui-149";

export default function Demo() {
  const [open, setOpen] = useState(false);
  const [fail, setFail] = useState(false);
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <section className="w-full max-w-[520px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6">
        <p className="text-[12.5px] text-mute">Project settings · Danger zone</p>
        <h3 className="mt-1 text-[16px] font-medium tracking-[-0.015em] text-ink">Delete astabyte-staging</h3>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">
          {deleted ? "The project is gone. Its domain frees up tomorrow." : "Removes the project, its 41 deployments and every environment variable."}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button variant="danger" onClick={() => setOpen(true)} disabled={deleted}>
            {deleted ? "Project deleted" : "Delete project"}
          </Button>
          {deleted ? (
            <Button variant="ghost" size="sm" onClick={() => setDeleted(false)}>
              Reset demo
            </Button>
          ) : (
            <label className="flex items-center gap-2 text-[12.5px] text-mute">
              <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
              Make the delete fail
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
