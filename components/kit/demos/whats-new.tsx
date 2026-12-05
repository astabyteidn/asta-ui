"use client";

import { useState } from "react";
import { WhatsNew, WhatsNewPopover, type WhatsNewEntry } from "@/components/kit/whats-new";

const d = (s: string) => new Date(`${s}T09:00:00Z`);

const ENTRIES: WhatsNewEntry[] = [
  {
    id: "c1",
    version: "v2.14",
    date: d("2026-12-03"),
    tags: ["new"],
    title: "Branch previews for every pull request",
    reactions: 42,
    body: [
      { type: "p", text: "Open a pull request and Astabyte builds a preview with its own URL. Reviewers can click through the change before it ships." },
      { type: "image", alt: "A pull request with a preview link and a build status", ratio: "16 / 7", caption: "Preview links show up right on the pull request." },
      { type: "list", items: ["Previews sleep after 24 hours without traffic", "Each preview gets its own `DATABASE_URL` from a branch database", "Turn them off per project in Settings"] },
    ],
  },
  {
    id: "c2",
    version: "v2.13.2",
    date: d("2026-11-29"),
    tags: ["improved", "fixed"],
    title: "Faster cold starts and steadier logs",
    reactions: 17,
    reacted: true,
    body: [
      { type: "p", text: "Functions now start up to 40% faster on the first request. Log lines no longer arrive out of order when a deploy rolls over." },
      { type: "list", items: ["Cold start p95 down from 820 ms to 490 ms", "Fixed duplicate lines in `astabyte logs --follow`"] },
    ],
  },
  {
    id: "c3",
    version: "v2.13",
    date: d("2026-11-21"),
    tags: ["new", "improved"],
    title: "Webhooks retry with backoff",
    reactions: 9,
    body: [
      { type: "p", text: "Failed webhook deliveries now retry up to eight times over 24 hours, with the wait doubling each time. You can replay any delivery by hand from the event log, and every attempt shows its status code and response time so you can see where it broke." },
    ],
  },
  {
    id: "c4",
    version: "v2.12.4",
    date: d("2026-11-12"),
    tags: ["fixed"],
    title: "Invoices show the right tax ID",
    body: [{ type: "p", text: "Invoices for workspaces that changed country mid-cycle printed the old tax ID. New invoices use the current one, and you can regenerate past ones from Billing." }],
  },
  {
    id: "c5",
    version: "v2.12",
    date: d("2026-11-04"),
    tags: ["new"],
    title: "Audit log export",
    reactions: 23,
    body: [{ type: "p", text: "Export the audit log as CSV or stream it to your SIEM. Filters you set on the page carry over to the export." }],
  },
  {
    id: "c6",
    version: "v2.11.1",
    date: d("2026-10-27"),
    tags: ["improved"],
    title: "Shorter build queue at peak hours",
    body: [{ type: "p", text: "We doubled build capacity in two regions. Median wait at 9 AM UTC dropped from 70 seconds to under 10." }],
  },
];

const OLDER: WhatsNewEntry[] = [
  { id: "c7", version: "v2.11", date: d("2026-10-15"), tags: ["new"], title: "Custom domains with automatic TLS", body: [{ type: "p", text: "Point a CNAME at Astabyte and the certificate is issued and renewed for you." }] },
  { id: "c8", version: "v2.10.3", date: d("2026-10-02"), tags: ["fixed"], title: "Two-factor prompts on Safari", body: [{ type: "p", text: "Passkey prompts no longer close on their own in Safari 19." }] },
];

const LAST_SEEN = d("2026-11-25");
const VIEWS = ["Updates", "Empty", "Loading", "Error"] as const;

// Pretend server: older entries arrive after a short wait, then the list is complete.
let served = false;
async function loadOlder() {
  await new Promise((r) => setTimeout(r, 700));
  if (served) return [];
  served = true;
  return OLDER;
}

export default function WhatsNewDemo() {
  const [view, setView] = useState<(typeof VIEWS)[number]>("Updates");
  const [seen, setSeen] = useState(LAST_SEEN);
  const entries = view === "Updates" ? ENTRIES : [];

  return (
    <div className="flex min-h-[640px] w-full flex-col items-center gap-5 p-4 sm:p-10">
      <div className="flex w-full max-w-[880px] items-center justify-between gap-3 rounded-[12px] bg-paper-2 px-3 py-2">
        <span className="text-[13px] font-medium">Astabyte</span>
        <WhatsNewPopover key={view} entries={entries} lastSeen={seen} onMarkRead={(_, at) => setSeen(at)} onOpenAll={() => setView("Updates")} />
      </div>
      <WhatsNew
        key={view}
        defaultEntries={entries}
        lastSeen={seen}
        onMarkRead={(_, at) => setSeen(at)}
        hasMore
        onLoadMore={loadOlder}
        loading={view === "Loading"}
        error={view === "Error" ? "Couldn't load the changelog" : null}
        onRetry={() => setView("Updates")}
        className="max-w-[880px]"
      />
      <div role="group" aria-label="Preview state" className="flex gap-1 rounded-lg bg-paper-2 p-1">
        {VIEWS.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => {
              served = false;
              setView(v);
            }}
            className="h-7 rounded-md px-2.5 text-[12.5px] text-mute outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
