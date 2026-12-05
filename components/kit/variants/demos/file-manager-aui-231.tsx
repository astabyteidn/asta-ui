"use client";

import { useState } from "react";
import { FileTable } from "@/components/kit/variants/file-manager-aui-231";

export default function Demo() {
  const [log, setLog] = useState("Rename a file, sort a column or delete and undo.");

  return (
    <div className="flex min-h-[480px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <FileTable
        className="max-w-[760px]"
        title="Shared with Astabyte"
        onRename={(_, name) => setLog(`Renamed to “${name}”.`)}
        onDelete={(ids) => setLog(`${ids.length === 1 ? "1 file" : `${ids.length} files`} moved to trash.`)}
        onOpen={(f) => setLog(`Opening “${f.name}”.`)}
      />
      <p className="text-[12.5px] text-mute" aria-live="polite">
        {log}
      </p>
    </div>
  );
}
