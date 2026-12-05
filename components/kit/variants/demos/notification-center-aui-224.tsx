"use client";

import { useState } from "react";
import { GroupedNotificationFeed } from "@/components/kit/variants/notification-center-aui-224";

export default function Demo() {
  const [note, setNote] = useState("");
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[540px] flex-col gap-2">
        <GroupedNotificationFeed
          title="Astabyte Studio activity"
          onOpen={(g, e) => setNote(`Opened ${e} in ${g}.`)}
          onMute={(g, m) => setNote(m ? `Muted ${g}. You'll still see mentions.` : `Unmuted ${g}.`)}
        />
        <p className="min-h-[18px] text-center text-[12.5px] text-mute" aria-live="polite">
          {note}
        </p>
      </div>
    </div>
  );
}
