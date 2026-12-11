# Event calendar (`event-calendar`)

Install: `pnpm dlx asta-ui@latest add event-calendar`. Import from `@/components/astabyte/event-calendar`. Page: https://ui.astabyte.com/event-calendar

## API

```tsx
export interface EventCalendarItem {
  id: string;
  title: string;
  /** The day it happens. Only the date part is used. */
  date: Date;
  /** Already formatted, e.g. "09:30" or "All day". */
  time?: string;
  /** Highlight it in the accent colour. */
  accent?: boolean;
  /** Optional detail shown in the day list. */
  note?: string;
}

export interface EventCalendarProps {
  events: EventCalendarItem[];
  /** The selected day. Pass with `onSelect` to control it. */
  selected?: Date;
  defaultSelected?: Date;
  onSelect?: (day: Date) => void;
  /** Override "today", handy for demos and tests. */
  today?: Date;
  /** BCP 47 locale for month and weekday names. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday. */
  weekStartsOn?: 0 | 1;
  onEventClick?: (event: EventCalendarItem) => void;
  className?: string;
}

export function EventCalendar({ events, selected, defaultSelected, onSelect, today: todayProp, locale, weekStartsOn = 1, onEventClick, className }: EventCalendarProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { EventCalendar, type EventCalendarItem } from "@/components/astabyte/event-calendar";

// Dates are built around today so the demo never looks empty.
const at = (offset: number) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset);
};

const EVENTS: EventCalendarItem[] = [
  { id: "e1", title: "Design review", date: at(0), time: "10:00", accent: true, note: "Room 2" },
  { id: "e2", title: "Lunch with Sekar", date: at(0), time: "12:30" },
  { id: "e3", title: "Ship v2.4", date: at(0), time: "16:00" },
  { id: "e4", title: "Hiring sync", date: at(1), time: "09:30" },
  { id: "e5", title: "Quarterly planning", date: at(3), time: "All day", accent: true },
  { id: "e6", title: "Dentist", date: at(4), time: "08:15" },
  { id: "e7", title: "Customer call", date: at(-2), time: "14:00", note: "Video" },
  { id: "e8", title: "Team dinner", date: at(6), time: "19:00" },
  { id: "e9", title: "Invoice run", date: at(9), time: "11:00" },
  { id: "e10", title: "Offsite", date: at(13), time: "All day", accent: true },
  { id: "e11", title: "Offsite", date: at(14), time: "All day", accent: true },
  { id: "e12", title: "Retro", date: at(-6), time: "15:30" },
  { id: "e13", title: "Board update", date: at(20), time: "10:00" },
  { id: "e14", title: "Roadmap draft due", date: at(-11), time: "17:00" },
];

export default function EventCalendarDemo() {
  const [opened, setOpened] = useState("");
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-4 sm:p-8">
      <div className="w-full max-w-[880px]">
        <EventCalendar events={EVENTS} onEventClick={(e) => setOpened(e.title)} />
      </div>
      <p className="min-h-4 text-center text-[12.5px] text-mute" aria-live="polite">
        {opened ? `Opened ${opened}` : "Pick a day, or use the arrow keys. Page Up and Page Down change the month."}
      </p>
    </div>
  );
}
```
