"use client";

import { CopyCommand } from "@/components/kit/variants/copy-button-aui-114";

const SETUP = [
  { label: "macOS", code: "# Install the CLI and sign in\nbrew install astabyte/tap/asta\nasta login\nasta deploy --project studio-web" },
  { label: "Linux", code: "# Install the CLI and sign in\ncurl -fsSL https://get.astabyte.com | sh\nasta login\nasta deploy --project studio-web" },
  { label: "Windows", code: "# Install the CLI and sign in\nwinget install Astabyte.Asta\nasta login\nasta deploy --project studio-web" },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper p-5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] sm:p-6">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-7">
          <section>
            <div className="mb-3 flex items-baseline gap-2.5">
              <span className="text-[12px] font-medium tabular-nums text-mute">01</span>
              <div className="min-w-0">
                <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Add the kit to your app</h3>
                <p className="mt-0.5 text-pretty text-[13px] text-mute">Pick your package manager. We remember it next time.</p>
              </div>
            </div>
            <CopyCommand pkg="asta-ui" storageKey="aui114-demo-pm" />
          </section>
          <section>
            <div className="mb-3 flex items-baseline gap-2.5">
              <span className="text-[12px] font-medium tabular-nums text-mute">02</span>
              <div className="min-w-0">
                <h3 className="text-balance text-[15px] font-medium tracking-[-0.015em] text-ink">Deploy from your terminal</h3>
                <p className="mt-0.5 text-pretty text-[13px] text-mute">Comments stay out of what you copy.</p>
              </div>
            </div>
            <CopyCommand title="Setup" tabs={SETUP} />
          </section>
        </div>
      </div>
    </div>
  );
}
