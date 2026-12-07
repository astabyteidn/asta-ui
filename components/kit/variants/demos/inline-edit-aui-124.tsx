"use client";

import { InlineTitleEditor, type DocHeader } from "@/components/kit/variants/inline-edit-aui-124";

// Saving takes a moment. A title with "offline" in it fails, to show the retry.
const save = (v: DocHeader) => new Promise<void>((resolve, reject) => setTimeout(() => (/offline/i.test(v.title) ? reject(new Error("offline")) : resolve()), 700));

const TASKS = [
  ["New pricing page", "Nadia Halim", "12 Jan"],
  ["Launch email to 4,200 customers", "Dimas Arya", "19 Jan"],
  ["Studio walkthrough video", "Rani Putri", "26 Jan"],
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[620px] flex-col gap-3">
        <InlineTitleEditor onSave={save} />
        <div className="rounded-[14px] bg-paper px-5 py-4 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:px-7">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-[12px] font-medium text-ink-2">Milestones</p>
            <p className="text-right text-[12px] text-mute">Try “Q1 launch plan offline” to see a failed save</p>
          </div>
          <ul className="mt-2 divide-y divide-line">
            {TASKS.map(([t, who, when]) => (
              <li key={t} className="flex min-h-11 items-center justify-between gap-3 text-[13.5px]">
                <span className="truncate tracking-[-0.005em] text-ink">{t}</span>
                <span className="flex shrink-0 items-center gap-2 text-[12px] text-mute">
                  <span className="max-sm:hidden">{who}</span>
                  <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11.5px] font-medium tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{when}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
