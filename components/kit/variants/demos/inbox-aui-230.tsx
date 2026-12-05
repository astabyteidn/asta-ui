"use client";

import { useState } from "react";
import { SupportQueue, type Ticket } from "@/components/kit/variants/inbox-aui-230";

const TICKETS: Ticket[] = [
  { id: "T-2041", subject: "Card charged twice for November", customer: "Rani Putri", account: "Team plan", priority: "urgent", dueIn: -12, preview: "Two charges of Rp 1.240.000 on my statement." },
  { id: "T-2039", subject: "Can't invite people with a .co.id email", customer: "Bayu Pratama", account: "Pro plan", priority: "high", dueIn: 25, preview: "The invite form says the address is invalid." },
  { id: "T-2038", subject: "Export stuck at 99%", customer: "Dewi Anggraini", account: "Team plan", priority: "high", dueIn: 70, assignee: "Dimas Arya" },
  { id: "T-2036", subject: "How do I export to MP4 at 60 fps?", customer: "Sari Wulandari", account: "Free plan", priority: "normal", dueIn: 240, assignee: "Nadia Lestari" },
  { id: "T-2033", subject: "Change the name on our invoices", customer: "Agus Setiawan", account: "Pro plan", priority: "normal", dueIn: 380 },
];

export default function Demo() {
  const [opened, setOpened] = useState("");

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <SupportQueue tickets={TICKETS} me="Nadia Lestari" onOpen={(t) => setOpened(`Opened ${t.id}: ${t.subject}`)} />
      <p aria-live="polite" className="min-h-[18px] text-[12.5px] text-mute">
        {opened || "Select tickets to assign or close them in bulk."}
      </p>
    </div>
  );
}
