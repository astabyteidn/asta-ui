"use client";

import { useEffect, useRef, useState } from "react";
import { TaskToaster, useTaskToast } from "@/components/kit/variants/toast-aui-146";

/** A fake request that settles after `ms`, and is cleared if the demo unmounts. */
function useFakeApi() {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((t) => window.clearTimeout(t));
  }, []);
  return <T,>(ms: number, value: T, fail = false) =>
    new Promise<T>((resolve, reject) => {
      timers.current.push(window.setTimeout(() => (fail ? reject(new Error("timeout")) : resolve(value)), ms));
    });
}

const JOBS = [
  { id: "export", label: "Export customers", hint: "1,204 rows as CSV" },
  { id: "publish", label: "Publish pricing page", hint: "ui.astabyte.com/pricing" },
  { id: "import", label: "Import from Notion", hint: "Fails the first time" },
];

function Panel() {
  const { run } = useTaskToast();
  const api = useFakeApi();
  const [log, setLog] = useState("");
  const tries = useRef(0);

  const start = (id: string) => {
    if (id === "export")
      void run(() => api(2200, "customers-2026-12-05.csv"), {
        loading: "Exporting customers",
        description: "1,204 rows. You can keep working.",
        success: (f) => `Exported ${f}`,
        error: "Export failed",
        action: { label: "Download", onClick: (f) => setLog(`Downloading ${f}.`) },
      });
    if (id === "publish")
      void run(() => api(1500, 42), {
        loading: "Publishing pricing page",
        success: (n) => `Pricing page is live · ${n} changes`,
        error: "Publish failed",
      });
    if (id === "import") {
      tries.current = 0;
      void run(
        () => {
          tries.current += 1;
          return api(1800, 38, tries.current === 1);
        },
        {
          loading: "Importing from Notion",
          description: "Reading 38 pages from Astabyte Wiki",
          success: (n) => `Imported ${n} pages`,
          error: "Notion didn’t respond. Your pages are untouched.",
        },
      ).catch(() => setLog("Import failed once. Use Try again on the toast."));
    }
  };

  return (
    <div className="w-full max-w-[460px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.3)]">
      <h3 className="text-[15px] font-medium tracking-[-0.01em] text-ink">Workspace jobs</h3>
      <p className="mt-1 text-[13px] text-mute">Each job runs in the background and reports back in one toast.</p>
      <ul className="mt-4 divide-y divide-line rounded-[10px] shadow-[inset_0_0_0_1px_var(--color-line)]">
        {JOBS.map((j) => (
          <li key={j.id} className="flex items-center gap-3 px-3.5 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-medium text-ink">{j.label}</p>
              <p className="truncate text-[12px] text-mute">{j.hint}</p>
            </div>
            <button
              type="button"
              onClick={() => start(j.id)}
              className="h-8 shrink-0 rounded-[7px] bg-ink px-3 text-[12.5px] font-medium text-paper outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Run job
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 min-h-[18px] text-[12.5px] text-mute" aria-live="polite">
        {log}
      </p>
    </div>
  );
}

export default function Demo() {
  return (
    <div className="relative flex min-h-[640px] w-full items-start justify-center p-5 pb-72 sm:p-8 sm:pb-72">
      <TaskToaster contained>
        <Panel />
      </TaskToaster>
    </div>
  );
}
