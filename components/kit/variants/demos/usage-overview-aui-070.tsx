"use client";

import { SeatUsage } from "@/components/kit/variants/usage-overview-aui-070";

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <SeatUsage
        title="Astabyte Team plan"
        seats={25}
        groups={[
          { id: "eng", label: "Engineering", used: 13 },
          { id: "design", label: "Design", used: 6 },
          { id: "sales", label: "Sales", used: 4 },
        ]}
        pending={4}
        onAddSeats={() => new Promise<void>((r) => setTimeout(r, 900))}
      />
    </div>
  );
}
