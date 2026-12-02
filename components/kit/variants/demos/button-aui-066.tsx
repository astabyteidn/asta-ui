"use client";

import { useState } from "react";
import { ButtonGroup, GroupButton } from "@/components/kit/variants/button-aui-066";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const MAIL = [
  { from: "Astabyte Billing", subject: "Your November invoice is ready", body: "Invoice 1042 for Rp 1.240.000 is attached. It is paid from your balance on 1 December." },
  { from: "Nadia, Design", subject: "New pricing page for review", body: "The yearly plans are in. Can you look at the comparison table before Friday?" },
  { from: "Astabyte Status", subject: "Scheduled maintenance on Sunday", body: "The dashboard is read-only from 01:00 to 02:00. API keys keep working." },
];

const VIEWS = [
  { id: "list", label: "List", d: "M3 4h10M3 8h10M3 12h10" },
  { id: "board", label: "Board", d: "M2.5 3h4v10h-4zM9.5 3h4v6h-4z" },
  { id: "calendar", label: "Calendar", d: "M2.5 4h11v9.5h-11zM2.5 7h11M5.5 2.5v3M10.5 2.5v3" },
];

export default function Demo() {
  const [i, setI] = useState(0);
  const [note, setNote] = useState("");
  const [unread, setUnread] = useState(false);
  const [view, setView] = useState("list");
  const m = MAIL[i];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[540px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        {/* An inbox action bar: actions on the left, the pager on the right. */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <ButtonGroup label="Message actions">
            <GroupButton icon={icon("M2.5 4h11v2.5h-11zM3.5 6.5v7h9v-7M6.5 9h3")} onClick={() => setNote(`Archived “${m.subject}”.`)}>
              Archive
            </GroupButton>
            <GroupButton aria-label="Snooze" icon={icon("M8 4.5V8l2.5 1.5M8 14.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z")} onClick={() => setNote("Snoozed until tomorrow at 09:00.")}>
              <span className="max-sm:hidden">Snooze</span>
            </GroupButton>
            <GroupButton aria-label="Mark as unread" pressed={unread} icon={icon("M2.5 4h11v8.5h-11zM2.5 4.5 8 9l5.5-4.5")} onClick={() => setUnread((u) => !u)}>
              <span className="max-sm:hidden">Unread</span>
            </GroupButton>
          </ButtonGroup>
          <div className="flex items-center gap-2.5">
            <span className="text-[12.5px] tabular-nums text-mute">
              {i + 1} of {MAIL.length}
            </span>
            <ButtonGroup label="Pager" size="sm">
              <GroupButton iconOnly aria-label="Previous message" disabled={i === 0} onClick={() => setI(i - 1)} icon={icon("M10 3.5 5.5 8l4.5 4.5")} />
              <GroupButton iconOnly aria-label="Next message" disabled={i === MAIL.length - 1} onClick={() => setI(i + 1)} icon={icon("m6 3.5 4.5 4.5L6 12.5")} />
            </ButtonGroup>
          </div>
        </div>
        <div className="p-5">
          <p className="text-[12.5px] text-mute">
            {m.from}
            {unread && <span className="ml-2 rounded-full bg-paper-2 px-2 py-0.5 text-[11px] font-medium text-ink">Unread</span>}
          </p>
          <p className="mt-1 text-[16px] font-medium tracking-[-0.015em] text-ink">{m.subject}</p>
          <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2">{m.body}</p>
          <p className="mt-3 min-h-[20px] text-[12.5px] text-mute" aria-live="polite">
            {note}
          </p>
        </div>
        {/* A view switch: the pressed state marks the current view. */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line p-4">
          <span className="text-[12.5px] text-mute">View</span>
          <ButtonGroup label="View" size="sm">
            {VIEWS.map((v) => (
              <GroupButton key={v.id} pressed={view === v.id} onClick={() => setView(v.id)} icon={icon(v.d)}>
                {v.label}
              </GroupButton>
            ))}
          </ButtonGroup>
        </div>
      </div>
    </div>
  );
}
