"use client";

import { UpgradeSummary } from "@/components/kit/variants/billing-aui-234";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// Try STUDIO10 or LAUNCH25. Anything else is rejected.
const CODES: Record<string, number> = { STUDIO10: 10, LAUNCH25: 25 };

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <UpgradeSummary
        className="max-w-[460px]"
        plan={{ name: "Astabyte Studio", monthly: 99000, yearly: 82000 }}
        defaultSeats={4}
        minSeats={3}
        credit={45000}
        taxRate={0.11}
        currency="IDR"
        locale="id-ID"
        renewsOn="5 Dec 2027"
        onApplyPromo={async (code) => {
          await wait(700);
          return CODES[code] ? { code, percent: CODES[code] } : null;
        }}
        onConfirm={() => wait(1100)}
      />
    </div>
  );
}
