"use client";

import { MemberBulkTable } from "@/components/kit/variants/team-members-aui-222";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[680px]">
        <MemberBulkTable
          onRoleChange={() => wait(700)}
          onRemove={async (ids) => {
            await wait(800);
            if (ids.length > 3) throw new Error("You can remove up to 3 people at a time on the Pro plan. Pick fewer and try again.");
          }}
        />
        <p className="mt-3 text-pretty text-center text-[12.5px] text-mute">Select a few people to see the action bar. Removing more than three fails on purpose.</p>
      </div>
    </div>
  );
}
