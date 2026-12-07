"use client";

import { useState } from "react";
import { TableFooterPager } from "@/components/kit/variants/pagination-aui-112";

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

const FIRST = ["Nadia", "Rani", "Dimas", "Laras", "Bayu", "Sekar", "Arif", "Wulan", "Galih", "Intan", "Reza", "Putri"];
const LAST = ["Putri", "Arya", "Santoso", "Wibowo", "Halim", "Lestari", "Nugroho", "Pratama"];
const ROLES = ["Admin", "Editor", "Viewer", "Billing"];
const TONES = ["bg-brand text-on-brand", "bg-ink text-paper", "bg-paper-2 text-ink", "bg-[color-mix(in_srgb,var(--color-brand)_14%,var(--color-paper))] text-brand"];
const TOTAL = 948;

const member = (i: number) => {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 7) % LAST.length];
  return { id: i, name: `${first} ${last}`, initials: first[0] + last[0], email: `${first}.${last}${i}@astabyte.com`.toLowerCase(), role: ROLES[(i * 3) % ROLES.length], tone: TONES[i % TONES.length] };
};

export default function Demo() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(10);
  const rows = Array.from({ length: Math.min(size, TOTAL - (page - 1) * size) }, (_, k) => member((page - 1) * size + k)).slice(0, 5);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[680px] overflow-hidden ${CARD}`}>
        <div className="flex flex-wrap items-start justify-between gap-3 p-5 pb-4 sm:p-6 sm:pb-4">
          <div className="min-w-0">
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Members</p>
            <p className="mt-0.5 text-[13px] text-mute">Everyone with access to the Astabyte workspace</p>
          </div>
          <p className="whitespace-nowrap text-[22px] font-medium leading-none tracking-[-0.03em] tabular-nums text-ink">
            {TOTAL.toLocaleString("en-US")}
            <span className="ml-1 text-[12px] font-normal tracking-normal text-mute">seats</span>
          </p>
        </div>
        <table className="w-full table-fixed text-left text-[13px]">
          <thead>
            <tr className="border-y border-line bg-paper-2/60 text-[12px] text-mute">
              <th scope="col" className="px-4 py-2 font-normal sm:px-6">Name</th>
              <th scope="col" className="hidden px-4 py-2 font-normal sm:table-cell">Email</th>
              <th scope="col" className="w-[96px] px-4 py-2 text-right font-normal sm:w-[112px] sm:px-6">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="transition-[background-color] duration-150 hover:bg-paper-2/70">
                <td className="px-4 py-2.5 sm:px-6">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10.5px] font-medium shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] ${r.tone}`}>
                      {r.initials}
                    </span>
                    <span className="truncate font-medium tracking-[-0.005em] text-ink">{r.name}</span>
                  </span>
                </td>
                <td className="hidden truncate px-4 py-2.5 text-ink-2 sm:table-cell">{r.email}</td>
                <td className="px-4 py-2.5 text-right sm:px-6">
                  <span className="inline-flex h-[22px] items-center rounded-[6px] bg-paper-2 px-1.5 text-[11.5px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">{r.role}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t border-line px-4 py-2 text-[11.5px] text-mute sm:px-6">First 5 rows of the page shown</p>
        <div className="border-t border-line px-4 py-3 sm:px-6">
          <TableFooterPager
            total={TOTAL}
            page={page}
            pageSize={size}
            itemLabel="members"
            onChange={(p, s) => {
              setPage(p);
              setSize(s);
            }}
          />
        </div>
      </div>
    </div>
  );
}
