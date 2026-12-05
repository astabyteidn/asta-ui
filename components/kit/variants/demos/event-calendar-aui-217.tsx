"use client";

import { useState } from "react";
import { WeekAgenda, type AgendaEvent } from "@/components/kit/variants/event-calendar-aui-217";

const EVENTS: AgendaEvent[] = [
  { id: "1", title: "Design review: pricing page", date: "2026-12-07", start: "10:00", end: "11:00", location: "Meet · Rani Putri", accent: true },
  { id: "2", title: "Sprint planning", date: "2026-12-07", start: "13:30", end: "14:30", location: "Room Bromo" },
  { id: "3", title: "Team offsite", date: "2026-12-08", location: "Kebun Raya Bogor" },
  { id: "4", title: "1:1 with Dimas", date: "2026-12-09", start: "09:00", end: "09:30", accent: true },
  { id: "5", title: "Customer call: Kopi Senja", date: "2026-12-09", start: "15:00", end: "15:45", location: "Zoom" },
  { id: "6", title: "Release 4.2 to production", date: "2026-12-10", start: "20:00", end: "21:00", location: "#deploys", accent: true },
  { id: "7", title: "Demo day", date: "2026-12-12", start: "16:00", end: "17:30", location: "Astabyte HQ, Jakarta" },
  { id: "8", title: "Year-end retro", date: "2026-12-15", start: "14:00", end: "15:30", location: "Room Rinjani" },
  { id: "9", title: "Invoice run", date: "2026-11-30", start: "08:00" },
];

export default function Demo() {
  const [events, setEvents] = useState(EVENTS);
  const [note, setNote] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[460px] flex-col gap-2">
        <WeekAgenda
          events={events}
          today="2026-12-09"
          onEventClick={(e) => setNote(`${e.title}${e.start ? ` at ${e.start}` : ", all day"}`)}
          onAdd={(d) => {
            const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
            setEvents((x) => [...x, { id: `n${x.length}`, title: "Focus time", date, start: "09:00", end: "11:00", accent: true }]);
            setNote("Added focus time, 09:00–11:00.");
          }}
        />
        <p className="min-h-[18px] px-1 text-[12.5px] tabular-nums text-ink-2" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
