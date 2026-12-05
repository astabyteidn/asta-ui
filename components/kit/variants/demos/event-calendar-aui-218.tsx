"use client";

import { useState } from "react";
import { DayTimeline, type TimelineEvent } from "@/components/kit/variants/event-calendar-aui-218";

const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

const DAYS: { title: string; today?: boolean; events: TimelineEvent[] }[] = [
  {
    title: "Thursday 5 December",
    today: true,
    events: [
      { id: "a", title: "Standup", start: "09:00", end: "09:30", subtitle: "Product team" },
      { id: "b", title: "Pricing workshop", start: "10:00", end: "12:00", subtitle: "Rani Putri", accent: true },
      { id: "c", title: "Interview", start: "11:00", end: "12:00", subtitle: "Dimas Arya" },
      { id: "d", title: "Lunch & learn: Postgres 18", start: "12:30", end: "13:30", subtitle: "Nadia Rahma" },
      { id: "e", title: "Partner call", start: "15:00", end: "16:00", subtitle: "Kopi Senja", tentative: true },
    ],
  },
  {
    title: "Friday 6 December",
    events: [
      { id: "f", title: "Sprint demo", start: "14:00", end: "15:30", subtitle: "Whole team", accent: true },
      { id: "g", title: "Office cleaning", start: "17:00", end: "18:00" },
    ],
  },
];

export default function Demo() {
  const [day, setDay] = useState(0);
  const [mine, setMine] = useState<Record<number, TimelineEvent[]>>({});
  const [note, setNote] = useState("Pick a free half hour to hold the room.");
  const d = DAYS[day];
  const events = [...d.events, ...(mine[day] ?? [])];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[480px] flex-col gap-2">
        <DayTimeline
          title={d.title}
          subtitle="Room Bromo · 8 seats · Astabyte HQ"
          events={events}
          now={d.today ? "11:40" : undefined}
          onPrev={day > 0 ? () => setDay(day - 1) : undefined}
          onNext={day < DAYS.length - 1 ? () => setDay(day + 1) : undefined}
          onSlot={(m) => {
            setMine((x) => ({ ...x, [day]: [...(x[day] ?? []), { id: `me-${day}-${m}`, title: "Your hold", start: hhmm(m), end: hhmm(m + 30), subtitle: "You", accent: true, tentative: true }] }));
            setNote(`Held ${hhmm(m)}–${hhmm(m + 30)}. Select it again to release it.`);
          }}
          onEventClick={(e) => {
            if (e.id.startsWith("me-")) {
              setMine((x) => ({ ...x, [day]: (x[day] ?? []).filter((y) => y.id !== e.id) }));
              setNote(`Released ${e.start}–${e.end}.`);
            } else setNote(`${e.title}, ${e.start}–${e.end}${e.subtitle ? ` · ${e.subtitle}` : ""}`);
          }}
        />
        <p className="min-h-[18px] px-1 text-[12.5px] tabular-nums text-ink-2" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
