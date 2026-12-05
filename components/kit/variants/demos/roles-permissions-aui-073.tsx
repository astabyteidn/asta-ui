"use client";

import { MemberRoleList } from "@/components/kit/variants/roles-permissions-aui-073";

const MEMBERS = [
  { id: "m1", name: "Nadia Rahma", email: "nadia@astabyte.com", role: "owner", you: true },
  { id: "m2", name: "Dimas Arya", email: "dimas@astabyte.com", role: "admin" },
  { id: "m3", name: "Rani Putri", email: "rani@astabyte.com", role: "editor" },
  { id: "m4", name: "Sekar Ayu", email: "sekar@astabyte.com", role: "editor" },
  { id: "m5", name: "Bayu Pratama", email: "bayu.pratama@studio-lima.id", role: "viewer", pending: true },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <MemberRoleList
        className="max-w-[620px]"
        title="Astabyte Studio members"
        members={MEMBERS}
        onSave={() => new Promise((r) => setTimeout(r, 900))}
      />
    </div>
  );
}
