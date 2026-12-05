"use client";

import { useEffect, useRef, useState } from "react";
import { StatStrip } from "@/components/kit/variants/stat-card-aui-164";

export default function Demo() {
  const [period, setPeriod] = useState("7d");
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  // Switching the period fetches for a moment, so the placeholders show in the same layout.
  const change = (id: string) => {
    setPeriod(id);
    setLoading(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLoading(false), 550);
  };

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[880px] flex-col gap-3">
        <StatStrip period={period} onPeriodChange={change} loading={loading} title="astabyte.com · Growth" />
        <p className="text-center text-[12.5px] text-pretty text-mute">Churn counts down as better, so a drop reads as good.</p>
      </div>
    </div>
  );
}
