"use client";

import { useState } from "react";
import { CopyField } from "@/components/kit/variants/copy-button-aui-113";

const fresh = () => `ab_live_${Array.from({ length: 28 }, () => "abcdefghjkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 31)]).join("")}`;

export default function Demo() {
  const [key, setKey] = useState("ab_live_7Hq2mWx9KpL4vRt8nZc3YbFd5sJe");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line px-5 py-4">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">API access</p>
          <p className="text-[12.5px] text-mute">Use these to call the Astabyte API from your server.</p>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-5">
          <CopyField label="Workspace ID" value="ws_01HK8Q3ASTABYTE" hint="Safe to share. It identifies your workspace." />
          <CopyField
            label="Secret key"
            value={key}
            secret
            hint="Keep this on your server. Anyone with it can act as your workspace."
            onRegenerate={() => new Promise<void>((r) => setTimeout(() => (setKey(fresh()), r()), 800))}
          />
          <CopyField label="Webhook URL" value="https://api.astabyte.com/hooks/ws_01HK8Q3/orders" />
        </div>
      </div>
    </div>
  );
}
