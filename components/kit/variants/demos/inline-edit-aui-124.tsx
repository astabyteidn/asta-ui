"use client";

import { InlineTitleEditor, type DocHeader } from "@/components/kit/variants/inline-edit-aui-124";

// Saving takes a moment. A title with "offline" in it fails, to show the retry.
const save = (v: DocHeader) => new Promise<void>((resolve, reject) => setTimeout(() => (/offline/i.test(v.title) ? reject(new Error("offline")) : resolve()), 700));

const TASKS = [
  ["New pricing page", "Nadia", "Jan 12"],
  ["Launch email to 4,200 customers", "Dimas Arya", "Jan 19"],
  ["Studio walkthrough video", "Rani Putri", "Jan 26"],
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[620px] flex-col gap-3">
        <InlineTitleEditor onSave={save} />
        <div className="rounded-[14px] bg-paper-2 px-5 py-4">
          <p className="text-[12.5px] text-mute">Milestones · try the title “Q1 launch plan offline” to see a failed save</p>
          <ul className="mt-2 divide-y divide-line">
            {TASKS.map(([t, who, when]) => (
              <li key={t} className="flex items-center justify-between gap-3 py-2.5 text-[13.5px]">
                <span className="truncate text-ink">{t}</span>
                <span className="shrink-0 text-[12.5px] text-mute">
                  {who} · {when}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
