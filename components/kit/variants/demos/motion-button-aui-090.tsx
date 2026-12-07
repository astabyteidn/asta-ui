"use client";

import { useState } from "react";
import { SubmitStateButton } from "@/components/kit/variants/motion-button-aui-090";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const WELL = "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

export default function Demo() {
  const [fail, setFail] = useState(false);
  const [name, setName] = useState("Astabyte Studio");
  const [msg, setMsg] = useState("");
  const [tone, setTone] = useState<"ok" | "err">("ok");

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="w-full max-w-[460px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span aria-hidden className={`grid h-9 w-9 shrink-0 place-items-center rounded-[9px] bg-paper-2 text-[12px] font-medium text-ink ${WELL}`}>
            AS
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-medium tracking-[-0.015em] text-ink">Workspace</h3>
            <p className="mt-0.5 text-[13px] text-mute">Shown on invoices and invite emails.</p>
          </div>
        </div>

        <label htmlFor="ws-name" className="mt-6 block text-[12px] font-medium text-ink-2">
          Workspace name
        </label>
        <input
          id="ws-name"
          name="organization"
          autoComplete="organization"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 h-10 w-full rounded-[8px] bg-paper px-3 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent)] transition-[box-shadow] duration-150 focus-visible:shadow-[inset_0_0_0_1px_var(--color-brand),0_0_0_3px_color-mix(in_srgb,var(--color-brand)_22%,transparent)] sm:text-[14px]"
        />
        <p className="mt-1.5 text-[12px] text-mute">
          Billing contact: <span className="text-ink-2">Nadia Lestari</span> · <span className="tabular-nums">Rp 1.490.000</span>/mo
        </p>

        <label className={`mt-5 flex cursor-pointer items-center justify-between gap-3 rounded-[10px] bg-paper-2 px-3.5 py-2.5 text-[13px] text-ink-2 ${WELL}`}>
          <span>Make the next save fail</span>
          <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4 shrink-0 accent-[var(--color-brand)]" />
        </label>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-5">
          <SubmitStateButton
            size="sm"
            variant="outline"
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
            size="sm"
            action={async () => {
              await wait(1100);
              if (fail) throw new Error("offline");
            }}
            onPhaseChange={(p) => {
              setTone(p === "error" ? "err" : "ok");
              setMsg(p === "error" ? "Couldn't reach the server. Check your connection and save again." : p === "success" ? `Saved “${name}”.` : "");
            }}
          >
            Save changes
          </SubmitStateButton>
        </div>
        <p aria-live="polite" className={`mt-3 min-h-[18px] text-pretty text-right text-[12px] ${tone === "err" ? "font-medium text-ink" : "text-mute"}`}>
          {msg}
        </p>
      </form>
    </div>
  );
}
