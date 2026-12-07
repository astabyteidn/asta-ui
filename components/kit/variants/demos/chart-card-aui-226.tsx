"use client";

import { useState } from "react";
import { BreakdownDonutCard, type BreakdownItem } from "@/components/kit/variants/chart-card-aui-226";

const rp = (n: number) => (n >= 1e9 ? `Rp ${(n / 1e9).toFixed(2).replace(".", ",")} M` : n >= 1e6 ? `Rp ${(n / 1e6).toFixed(1).replace(".", ",")} jt` : `Rp ${Math.round(n / 1000)}k`);

const DATA: Record<string, { channels: BreakdownItem[]; plans: BreakdownItem[] }> = {
  nov: {
    channels: [
      { id: "web", label: "Web store", value: 48_200_000, note: "1.204 orders" },
      { id: "app", label: "Mobile app", value: 31_600_000, note: "868 orders" },
      { id: "market", label: "Marketplaces", value: 18_900_000, note: "512 orders" },
      { id: "pos", label: "In person", value: 7_400_000, note: "141 orders" },
      { id: "b2b", label: "Wholesale", value: 3_100_000, note: "6 orders" },
      { id: "ref", label: "Referrals", value: 1_200_000, note: "22 orders" },
    ],
    plans: [
      { id: "pro", label: "Pro", value: 64_000_000, note: "320 seats" },
      { id: "team", label: "Team", value: 38_500_000, note: "110 workspaces" },
      { id: "starter", label: "Starter", value: 9_900_000, note: "198 seats" },
    ],
  },
  oct: {
    channels: [
      { id: "web", label: "Web store", value: 41_000_000, note: "1.051 orders" },
      { id: "market", label: "Marketplaces", value: 22_300_000, note: "604 orders" },
      { id: "app", label: "Mobile app", value: 24_800_000, note: "690 orders" },
      { id: "pos", label: "In person", value: 6_900_000, note: "133 orders" },
    ],
    plans: [
      { id: "pro", label: "Pro", value: 58_000_000, note: "290 seats" },
      { id: "team", label: "Team", value: 35_000_000, note: "100 workspaces" },
      { id: "starter", label: "Starter", value: 11_000_000, note: "220 seats" },
    ],
  },
  dec: { channels: [], plans: [] },
};

const MONTHS = [
  { id: "oct", label: "Oct" },
  { id: "nov", label: "Nov" },
  { id: "dec", label: "Dec" },
];

function MonthSwitch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label="Month" className="inline-flex rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
      {MONTHS.map((m) => (
        <button
          key={m.id}
          type="button"
          aria-pressed={value === m.id}
          onClick={() => onChange(m.id)}
          className="h-7 rounded-[6px] px-2.5 text-[12.5px] font-medium text-mute outline-none transition-[background-color,color,box-shadow] duration-150 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]"
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

export default function Demo() {
  const [month, setMonth] = useState("nov");
  const d = DATA[month];

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="grid w-full max-w-[960px] grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <BreakdownDonutCard
          key={`c-${month}`}
          title="Revenue by channel"
          totalLabel={`${MONTHS.find((m) => m.id === month)?.label} revenue`}
          items={d.channels}
          format={rp}
          actions={<MonthSwitch value={month} onChange={setMonth} />}
          empty="December has no closed sales yet. Check back after the first order."
        />
        <BreakdownDonutCard key={`p-${month}`} title="Subscriptions by plan" totalLabel="MRR" items={d.plans} format={rp} empty="No subscription revenue this month yet." />
      </div>
    </div>
  );
}
