"use client";

import { useRef } from "react";
import { ActionableNotifications } from "@/components/kit/variants/notification-center-aui-223";

export default function Demo() {
  const retried = useRef(false);
  // Actions take a moment. The first deploy retry fails, to show the error on its row.
  const act = (notice: string, action: string) =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => {
        if (notice === "deploy" && action === "retry" && !retried.current) {
          retried.current = true;
          reject(new Error("The build runner is busy. Try again in a few seconds."));
        } else resolve();
      }, 800),
    );

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <ActionableNotifications className="max-w-[540px]" onAction={act} />
    </div>
  );
}
