"use client";

import { useState } from "react";
import { MaintenanceSchedule } from "@/components/kit/variants/status-page-aui-084";

// A fixed "now" so the database window reads as in progress.
const NOW = new Date("2026-12-06T18:20:00Z");

export default function Demo() {
  const [note, setNote] = useState("");
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <MaintenanceSchedule className="max-w-[600px]" now={NOW} onAddToCalendar={(w) => setNote(`Saved “${w.title}” as a calendar file.`)} />
      <p className="min-h-[20px] text-[12.5px] text-mute" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
