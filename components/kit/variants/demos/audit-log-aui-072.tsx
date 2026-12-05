"use client";

import { useEffect, useRef, useState } from "react";
import { RecordHistory, type RecordVersion } from "@/components/kit/variants/audit-log-aui-072";

const START: RecordVersion[] = [
  { id: "v14", author: "Rani Putri", at: "2026-12-04T09:12:00Z", summary: "Raised the seat limit", changes: [{ field: "Seat limit", before: "25", after: "50" }, { field: "Plan", before: "Starter", after: "Team" }] },
  { id: "v13", author: "Dimas Arya", at: "2026-11-28T03:40:00Z", summary: "New billing email", changes: [{ field: "Billing email", before: "finance@astabyte.com", after: "billing@astabyte.com" }] },
  { id: "v12", author: "Nadia Halim", at: "2026-11-15T07:05:00Z", summary: "Added a tax ID", changes: [{ field: "Tax ID (NPWP)", after: "01.234.567.8-901.000" }, { field: "Invoice note", before: "Thank you!", after: "" }] },
  { id: "v11", author: "Rani Putri", at: "2026-10-30T12:20:00Z", summary: "Workspace created", changes: [{ field: "Plan", after: "Starter" }, { field: "Seat limit", after: "25" }, { field: "Billing email", after: "finance@astabyte.com" }] },
];

export default function Demo() {
  const [versions, setVersions] = useState(START);
  const failed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <div className="flex min-h-[460px] w-full items-center justify-center p-5 sm:p-8">
      <RecordHistory
        className="max-w-[720px]"
        record="Billing settings · Astabyte"
        versions={versions}
        onRestore={(v) =>
          new Promise<void>((resolve, reject) => {
            timer.current = setTimeout(() => {
              // The first restore fails once, so the error and retry are easy to see.
              if (!failed.current) {
                failed.current = true;
                reject(new Error("offline"));
                return;
              }
              setVersions((vs) => {
                // What each field holds now, read from the newest version that touched it.
                const live = (field: string) => vs.flatMap((x) => x.changes).find((c) => c.field === field)?.after;
                const next: RecordVersion = {
                  id: `v${15 + vs.length - START.length}`,
                  author: "You",
                  at: "2026-12-05T03:30:00Z",
                  summary: `Restored “${v.summary}”`,
                  changes: v.changes.map((c) => ({ field: c.field, before: live(c.field), after: c.after })),
                };
                return [next, ...vs];
              });
              resolve();
            }, 900);
          })
        }
      />
    </div>
  );
}
