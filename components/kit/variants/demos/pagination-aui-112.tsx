"use client";

import { useState } from "react";
import { TableFooterPager } from "@/components/kit/variants/pagination-aui-112";

const FIRST = ["Nadia", "Rani", "Dimas", "Laras", "Bayu", "Sekar", "Arif", "Wulan", "Galih", "Intan", "Reza", "Putri"];
const LAST = ["Putri", "Arya", "Santoso", "Wibowo", "Halim", "Lestari", "Nugroho", "Pratama"];
const ROLES = ["Admin", "Editor", "Viewer", "Billing"];
const TOTAL = 948;

const member = (i: number) => {
  const first = FIRST[i % FIRST.length];
  const last = LAST[(i * 7) % LAST.length];
  return { id: i, name: `${first} ${last}`, email: `${first}.${last}${i}@astabyte.com`.toLowerCase(), role: ROLES[(i * 3) % ROLES.length] };
};

export default function Demo() {
  const [page, setPage] = useState(3);
  const [size, setSize] = useState(10);
  const rows = Array.from({ length: Math.min(size, TOTAL - (page - 1) * size) }, (_, k) => member((page - 1) * size + k)).slice(0, 5);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[680px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="border-b border-line p-4 sm:px-5">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Members</p>
          <p className="text-[12.5px] text-mute">Everyone with access to the Astabyte workspace</p>
        </div>
        <table className="w-full text-left text-[13px]">
          <thead>
            <tr className="border-b border-line text-[12px] text-mute">
              <th scope="col" className="px-4 py-2 font-normal sm:px-5">Name</th>
              <th scope="col" className="hidden px-4 py-2 font-normal sm:table-cell">Email</th>
              <th scope="col" className="px-4 py-2 text-right font-normal sm:px-5">Role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 font-medium text-ink sm:px-5">{r.name}</td>
                <td className="hidden truncate px-4 py-2.5 text-ink-2 sm:table-cell">{r.email}</td>
                <td className="px-4 py-2.5 text-right text-ink-2 sm:px-5">{r.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t border-line px-4 py-2 text-[11.5px] text-mute sm:px-5">First 5 rows of the page shown</p>
        <div className="border-t border-line p-3 sm:px-5">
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
