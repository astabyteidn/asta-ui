"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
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
  { id: "export", label: "Export customers", hint: "1.204 rows as CSV", icon: "M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" },
  { id: "publish", label: "Publish pricing page", hint: "ui.astabyte.com/pricing", icon: "M8 13.5V5M4.5 8.5 8 5l3.5 3.5M3 2.5h10" },
  { id: "import", label: "Import from Notion", hint: "38 pages · fails the first time", icon: "M3 3h10v10H3zM6 6.5h4M6 9.5h4" },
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
        description: "1.204 rows. You can keep working.",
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
    <div className="w-full max-w-[460px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-6">
      <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Workspace jobs</h3>
      <p className="mt-0.5 text-pretty text-[13px] text-mute">Each job runs in the background and reports back in one toast.</p>
      <ul className="mt-5 rounded-[10px] bg-paper-2 p-1 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        {JOBS.map((j) => (
          <li key={j.id} className="flex min-h-[52px] items-center gap-3 rounded-[8px] px-2.5 py-2 transition-[background-color] duration-150 hover:bg-paper/70">
            <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-paper text-mute shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
              <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={j.icon} />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-ink">{j.label}</p>
              <p className="truncate text-[12px] text-mute">{j.hint}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => start(j.id)} aria-label={`Run ${j.label}`}>
              Run
            </Button>
          </li>
        ))}
      </ul>
      <p className="mt-3 min-h-[18px] text-[12px] text-mute" aria-live="polite">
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
