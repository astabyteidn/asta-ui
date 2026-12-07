"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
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
      <div className="w-full max-w-[880px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-7">
        <div className="mb-7 flex items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-[13px] text-mute">
            Astabyte CRM · <span className="font-medium text-ink">Pipeline</span>
          </p>
          <span className="text-[12.5px] tabular-nums text-mute">0 deals</span>
        </div>
        <StarterEmptyState
          tasks={TASKS.map((t) => ({ ...t, done: done.includes(t.id) }))}
          pendingId={busy}
          onAction={act}
          secondary={{ label: "Use sample data", onClick: () => setNote("Added 12 sample deals. Remove them any time from Settings.") }}
          onFinish={() => setNote("Opening your pipeline.")}
        />
        <div className="mt-5 flex min-h-8 flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
          {done.length === TASKS.length && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDone([]);
                setNote("");
              }}
            >
              Start over
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
