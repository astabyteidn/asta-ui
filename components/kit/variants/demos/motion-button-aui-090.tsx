"use client";

import { useState } from "react";
import { SubmitStateButton } from "@/components/kit/variants/motion-button-aui-090";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Demo() {
  const [fail, setFail] = useState(false);
  const [name, setName] = useState("Astabyte Studio");
  const [msg, setMsg] = useState("");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-full max-w-[440px] rounded-[14px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)] sm:p-6"
      >
        <h3 className="text-[15px] font-medium text-ink">Workspace</h3>
        <p className="mt-0.5 text-[12.5px] text-mute">Shown on invoices and invite emails.</p>
        <label htmlFor="ws-name" className="mt-4 block text-[13px] font-medium text-ink">
          Workspace name
        </label>
        <input
          id="ws-name"
          name="organization"
          autoComplete="organization"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 h-10 w-full rounded-[8px] bg-paper px-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] focus-visible:ring-2 focus-visible:ring-brand/50 sm:text-[14px]"
        />
        <label className="mt-3 flex items-center gap-2 text-[12.5px] text-mute">
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4 accent-[var(--color-brand)]" />
          Make the next save fail
        </label>

        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
          <SubmitStateButton
            size="sm"
            variant="accent"
            pendingLabel="Sending…"
            successLabel="Sent"
            errorLabel="Resend"
            action={() => wait(900)}
            className="mr-auto"
          >
            Send test invoice
          </SubmitStateButton>
          <SubmitStateButton
            type="submit"
            action={async () => {
              await wait(1100);
              if (fail) throw new Error("offline");
            }}
            onPhaseChange={(p) => setMsg(p === "error" ? "Couldn't reach the server. Check your connection and save again." : p === "success" ? `Saved “${name}”.` : "")}
          >
            Save changes
          </SubmitStateButton>
        </div>
        <p aria-live="polite" className="mt-2 min-h-[18px] text-right text-[12.5px] text-mute">
          {msg}
        </p>
      </form>
    </div>
  );
}
