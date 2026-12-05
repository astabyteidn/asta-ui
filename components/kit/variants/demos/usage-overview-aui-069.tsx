"use client";

import { useState } from "react";
import { CreditBalance } from "@/components/kit/variants/usage-overview-aui-069";

export default function Demo() {
  const [fail, setFail] = useState(false);
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <CreditBalance
        title="Astabyte AI credits"
        balance={6120}
        onTopUp={() =>
          new Promise<void>((resolve, reject) => {
            setTimeout(() => (fail ? reject(new Error("declined")) : resolve()), 1100);
          })
        }
      />
      <label className="flex items-center gap-2 text-[12.5px] text-mute">
        <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
        Decline the next payment
      </label>
    </div>
  );
}
