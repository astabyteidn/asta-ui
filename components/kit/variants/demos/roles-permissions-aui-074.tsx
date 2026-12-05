"use client";

import { RoleAccessPreview } from "@/components/kit/variants/roles-permissions-aui-074";

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <RoleAccessPreview
        className="max-w-[640px]"
        title="Move a guest into Astabyte Studio"
        defaultEmail="rani@studio-lima.id"
        defaultRole="editor"
        fromRole="viewer"
        onInvite={() => new Promise((r) => setTimeout(r, 900))}
      />
    </div>
  );
}
