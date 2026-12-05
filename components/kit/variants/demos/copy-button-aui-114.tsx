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
      <div className="grid w-full max-w-[560px] gap-5">
        <div>
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Add the kit to your app</p>
          <p className="mb-2.5 text-[13px] text-mute">Pick your package manager. We remember it next time.</p>
          <CopyCommand pkg="asta-ui" storageKey="aui114-demo-pm" />
        </div>
        <div>
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Deploy from your terminal</p>
          <p className="mb-2.5 text-[13px] text-mute">Comments stay out of what you copy.</p>
          <CopyCommand title="Setup" tabs={SETUP} />
        </div>
      </div>
    </div>
  );
}
