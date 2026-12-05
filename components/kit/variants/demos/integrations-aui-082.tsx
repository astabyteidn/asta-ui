"use client";

import { useRef, useState } from "react";
import { IntegrationConsent } from "@/components/kit/variants/integrations-aui-082";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export default function Demo() {
  const [run, setRun] = useState(0);
  const [note, setNote] = useState("The first try fails on purpose, so the error is easy to see.");
  // Fails once per run so the retry path shows.
  const failed = useRef(false);

  async function authorize({ workspace, scopes }: { workspace: string; scopes: string[] }) {
    await wait(1100);
    if (!failed.current) {
      failed.current = true;
      throw new Error("Gridbook didn't answer in time. Your choices are kept, so try again.");
    }
    setNote(`Granted ${scopes.length} scopes in ${workspace}.`);
  }

  const restart = () => {
    failed.current = false;
    setNote("Started over.");
    setRun((r) => r + 1);
  };

  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 bg-paper-2/50 p-5 sm:p-8">
      <IntegrationConsent key={run} onAuthorize={authorize} onCancel={() => setNote("Cancelled. Nothing was shared.")} onDone={restart} />
      <p className="text-center text-[12.5px] text-mute" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
