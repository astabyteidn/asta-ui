"use client";

import { useState } from "react";
import { NotificationInbox, type AppNotification } from "@/components/kit/variants/inbox-aui-229";

const NOTES: AppNotification[] = [
  { id: "n1", kind: "mention", actor: "Rani Putri", text: "mentioned you in Pricing page v3", quote: "Can you check the copy on the yearly toggle?", time: "5m", group: "Today" },
  { id: "n2", kind: "assign", actor: "Dimas Arya", text: "assigned you AST-482", time: "1h", group: "Today" },
  { id: "n3", kind: "comment", actor: "Nadia Lestari", text: "replied on Export dialog", quote: "Fixed in today's build, can you retest on Safari?", time: "3h", group: "Today" },
  { id: "n4", kind: "mention", actor: "Bayu Pratama", text: "mentioned you in Sprint 24 notes", time: "Yesterday", group: "Earlier", read: true },
  { id: "n5", kind: "system", text: "Your November invoice for Rp 1.240.000 is ready.", time: "Yesterday", group: "Earlier", read: true },
  { id: "n6", kind: "comment", actor: "Sari Wulandari", text: "commented on Onboarding checklist", time: "2 Dec", group: "Earlier", read: true },
];

export default function Demo() {
  const [opened, setOpened] = useState("");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <NotificationInbox notifications={NOTES} onOpen={(n) => setOpened(`Opened: ${n.actor ? `${n.actor} ` : ""}${typeof n.text === "string" ? n.text : ""}`)} />
      <p aria-live="polite" className="min-h-[18px] text-[12.5px] text-mute">
        {opened || "Try the tabs with the arrow keys."}
      </p>
    </div>
  );
}
