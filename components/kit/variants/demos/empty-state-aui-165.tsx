"use client";

import { useEffect, useRef, useState } from "react";
import { StarterEmptyState, type StarterTask } from "@/components/kit/variants/empty-state-aui-165";

const TASKS: StarterTask[] = [
  { id: "import", title: "Bring in your contacts", description: "Upload a CSV or connect a CRM. Duplicates merge on email.", actionLabel: "Import contacts", icon: "M8 2.5v7M5 6.5l3 3 3-3M3 11v2.5h10V11" },
  { id: "invite", title: "Invite your team", description: "Teammates see the same pipeline and can be assigned deals.", actionLabel: "Invite people", icon: "M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5c.5-2.5 2.3-3.8 4.5-3.8s4 1.3 4.5 3.8M12 5.5v4M10 7.5h4" },
  { id: "connect", title: "Connect your inbox", description: "Replies land on the right contact without copy and paste.", actionLabel: "Connect inbox", icon: "M2 4h12v8.5H2zM2 4.5 8 9l6-4.5" },
];

const DONE_NOTE: Record<string, string> = {
  import: "Imported 214 contacts from astabyte-leads.csv.",
  invite: "Invited Nadia and Dimas Arya to the workspace.",
  connect: "Connected sales@astabyte.com.",
};

export default function Demo() {
  const [done, setDone] = useState<string[]>(["invite"]);
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const act = (id: string) => {
    if (busy) return;
    setBusy(id);
    setNote(`Working on it…`);
    timer.current = window.setTimeout(() => {
      setDone((d) => [...d, id]);
      setBusy(null);
      setNote(DONE_NOTE[id]);
    }, 700);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[880px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] sm:p-7">
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-[13px] font-medium text-ink">Astabyte CRM · Pipeline</p>
          <span className="text-[12.5px] text-mute">0 deals</span>
        </div>
        <StarterEmptyState
          tasks={TASKS.map((t) => ({ ...t, done: done.includes(t.id), actionLabel: busy === t.id ? "Working…" : t.actionLabel }))}
          onAction={act}
          secondary={{ label: "Use sample data", onClick: () => setNote("Added 12 sample deals. Remove them any time from Settings.") }}
          onFinish={() => setNote("Opening your pipeline.")}
        />
        <div className="mt-5 flex min-h-8 flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
          {done.length === TASKS.length && (
            <button
              type="button"
              onClick={() => {
                setDone([]);
                setNote("");
              }}
              className="h-8 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink-2 outline-none transition-colors hover:bg-paper-2 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Start over
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
