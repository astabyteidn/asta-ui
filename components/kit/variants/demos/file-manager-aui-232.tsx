"use client";

import { useState } from "react";
import { ColumnBrowser } from "@/components/kit/variants/file-manager-aui-232";

export default function Demo() {
  const [note, setNote] = useState("Click through the folders, or use the arrow keys.");

  return (
    <div className="flex min-h-[440px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <ColumnBrowser
        className="max-w-[720px]"
        rootLabel="Astabyte files"
        onOpen={(n) => setNote(`Opening “${n.name}”.`)}
        onCopyLink={async (n) => {
          try {
            await navigator.clipboard.writeText(`https://files.astabyte.com/s/${n.id}`);
            setNote(`Link to “${n.name}” copied.`);
          } catch {
            setNote("Couldn't reach the clipboard. Copy the link from the address bar instead.");
          }
        }}
      />
      <p className="text-[12.5px] text-mute" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
