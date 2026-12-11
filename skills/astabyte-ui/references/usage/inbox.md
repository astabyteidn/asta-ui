# Inbox (`inbox`)

Install: `pnpm dlx asta-ui@latest add inbox`. Import from `@/components/astabyte/inbox`. Page: https://ui.astabyte.com/inbox

## API

```tsx
export interface InboxMessage {
  id: string;
  from: string;
  email: string;
  subject: string;
  /** The first line, shown in the list. */
  preview: string;
  /** Paragraphs of the message. */
  body: string[];
  /** Already formatted, e.g. "9:41" or "Mon". */
  time: string;
  unread?: boolean;
  starred?: boolean;
  /** A short tag, e.g. "Billing". */
  label?: string;
}

export interface InboxProps {
  messages: InboxMessage[];
  /** Called after a message is archived and the undo window has passed. */
  onArchive?: (id: string) => void;
  onReply?: (id: string, text: string) => void;
  /** Height of the whole view in px. */
  height?: number;
  className?: string;
}

export function Inbox({ messages, onArchive, onReply, height = 560, className }: InboxProps)
```

## Example

```tsx
"use client";

import { Inbox, type InboxMessage } from "@/components/astabyte/inbox";

const MESSAGES: InboxMessage[] = [
  {
    id: "m1",
    from: "Ingrid Solberg",
    email: "ingrid@junipergoods.example",
    subject: "Homepage review notes",
    preview: "Loved the new hero. Two small things on mobile before we ship…",
    body: [
      "Hi team,",
      "Loved the new hero. Two small things on mobile before we ship: the price row wraps under 360px, and the sticky cart button covers the last FAQ item.",
      "I also asked support what people write in about most. Delivery dates come first, so a line under the price would help. I put a rough version in the shared file.",
      "Otherwise this is ready. Can we aim for Thursday? I'm free after 2 if you want to look at it together.",
      "Ingrid",
    ],
    time: "9:41",
    unread: true,
    label: "Client",
  },
  {
    id: "m2",
    from: "Astabyte Billing",
    email: "billing@astabyte.com",
    subject: "Invoice INV-2026-0142 is due Nov 15",
    preview: "Your invoice for $13,697.71 is ready. Pay online in a minute…",
    body: ["Your invoice for $13,697.71 is ready.", "You can pay online, or download the PDF for bank transfer. Thanks for working with us.", "The invoice covers the October build, two rounds of review and the hosting for this quarter. Reply here if a line looks wrong and we will fix it the same day."],
    time: "8:12",
    unread: true,
    label: "Billing",
  },
  {
    id: "m3",
    from: "Kwame Asante",
    email: "kwame@astabyte.com",
    subject: "Re: chart colours",
    preview: "Agreed, down stays neutral. I pushed the change to the branch.",
    body: ["Agreed, down stays neutral and up stays blue. I pushed the change to the branch.", "Let me know if the dashed last-period line reads well enough on the projector."],
    time: "Yesterday",
    starred: true,
  },
  {
    id: "m4",
    from: "Yuki Tanabe",
    email: "yuki@northpeak.example",
    subject: "Kickoff next week?",
    preview: "We signed off the budget. Does Tuesday 10:00 your time work…",
    body: ["We signed off the budget this morning.", "Does Tuesday 10:00 your time work for a kickoff? I'll bring our product lead and the two engineers who'll pair with you."],
    time: "Mon",
    unread: true,
    label: "New lead",
  },
  {
    id: "m5",
    from: "Tomasz Wrona",
    email: "tomasz@astabyte.com",
    subject: "Deploy is green",
    preview: "Version 0.9.1 is live. Healthz 200 on both replicas.",
    body: ["Version 0.9.1 is live. Healthz 200 on both replicas, and the CDN copy picked up the new build within a minute."],
    time: "Sun",
  },
  {
    id: "m6",
    from: "Zainab Okoro",
    email: "zainab@fieldnotes.example",
    subject: "Your talk slides",
    preview: "Thanks again for speaking. Could you send the deck so we can…",
    body: ["Thanks again for speaking on Thursday. Could you send the deck so we can share it with attendees?", "No rush, end of next week is fine."],
    time: "Nov 14",
    starred: true,
  },
];

export default function InboxDemo() {
  return (
    <div className="flex min-h-[640px] w-full items-center justify-center p-3 sm:p-6">
      <Inbox className="max-w-[920px]" messages={MESSAGES} height={580} />
    </div>
  );
}
```
