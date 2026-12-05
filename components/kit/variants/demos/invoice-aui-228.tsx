"use client";

import { useState } from "react";
import { Button } from "@/components/kit/button";
import { InvoiceEditor } from "@/components/kit/variants/invoice-aui-228";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [run, setRun] = useState(0);
  const [fail, setFail] = useState(false);

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-5 sm:p-8">
      <InvoiceEditor
        key={run}
        number="INV-2026-0143"
        defaultClient="PT Sinar Kopi Nusantara"
        defaultLines={[
          { id: "a", description: "Brand refresh, logo and colours", quantity: 1, price: 18_500_000 },
          { id: "b", description: "Product photos, half day", quantity: 2, price: 3_250_000 },
          { id: "d", description: "Social media kit, 12 templates", quantity: 1, price: 4_800_000 },
          { id: "c", description: "", quantity: 1, price: 0 },
        ]}
        onSaveDraft={() => wait(700)}
        onSend={async () => {
          await wait(1100);
          if (fail) throw new Error("offline");
        }}
      />
      <div className="flex flex-wrap items-center justify-center gap-3 text-[12.5px] text-ink-2">
        <span className="text-mute">Fill the email and the empty item, then send.</span>
        <label className="flex h-9 items-center gap-2">
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
          Make sending fail
        </label>
        <Button variant="ghost" size="sm" onClick={() => setRun((r) => r + 1)}>
          Reset form
        </Button>
      </div>
    </div>
  );
}
