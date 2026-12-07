"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { CancelDeleteWorkspace } from "@/components/kit/variants/cancel-flow-aui-088";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [run, setRun] = useState(0);
  const [kept, setKept] = useState(false);

  return (
    <div className="flex min-h-[760px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      {kept ? (
        <div className="flex w-full max-w-[540px] flex-col items-center gap-4 rounded-[14px] bg-paper px-6 py-12 text-center shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
          <p role="status" className="text-[15px] font-medium tracking-[-0.015em] text-ink">
            <span className="font-mono text-[14px]">astabyte-studio</span> stays as it is.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setKept(false);
              setRun((r) => r + 1);
            }}
          >
            Show the form again
          </Button>
        </div>
      ) : (
        <CancelDeleteWorkspace
          key={run}
          workspace="astabyte-studio"
          plan="Pro"
          graceDays={14}
          deleteOn="Dec 19, 2026"
          consequences={[
            "Billing stops and Pro ends today. Unused days are refunded.",
            "38 projects, their files and comments are deleted after 14 days.",
            "Dimas, Sari and 10 other members lose access straight away.",
          ]}
          onExport={() => wait(900)}
          onConfirm={() => wait(1100)}
          onRestore={() => wait(900)}
          onKeep={() => setKept(true)}
        />
      )}
    </div>
  );
}
