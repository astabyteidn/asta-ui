"use client";

import { useState } from "react";
import { CancelDeleteWorkspace } from "@/components/kit/variants/cancel-flow-aui-088";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [run, setRun] = useState(0);
  const [kept, setKept] = useState(false);

  return (
    <div className="flex min-h-[760px] w-full flex-col items-center justify-center gap-4 p-4 sm:p-8">
      {kept ? (
        <div className="flex w-full max-w-[560px] flex-col items-center gap-3 rounded-[14px] bg-paper-2 px-6 py-10 text-center">
          <p role="status" className="text-[15px] font-medium text-ink">
            astabyte-studio stays as it is.
          </p>
          <button
            type="button"
            onClick={() => {
              setKept(false);
              setRun((r) => r + 1);
            }}
            className="h-9 rounded-md px-3 text-[13px] font-medium text-ink outline-none transition-[background-color] duration-150 hover:bg-paper focus-visible:ring-2 focus-visible:ring-brand/50"
          >
            Show the form again
          </button>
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
