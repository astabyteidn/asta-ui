"use client";

import { useState } from "react";
import { AttachComposer } from "@/components/kit/variants/file-upload-aui-153";

type Msg = { id: number; who: string; me?: boolean; text: string; files?: string[] };

// A fake upload: about a second, and it stops if the chip is removed.
const upload = (_: File, set: (p: number) => void, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    let p = 0;
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      p = Math.min(1, p + 0.17 + Math.random() * 0.1);
      set(p);
      if (p >= 1) resolve();
      else t = setTimeout(tick, 200);
    };
    t = setTimeout(tick, 200);
    signal.addEventListener("abort", () => (clearTimeout(t), reject(new Error("aborted"))), { once: true });
  });

export default function Demo() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, who: "Sekar · Astabyte Support", text: "Hi Rani, can you send the invoice and a screenshot of the error you see at checkout?" },
  ]);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[560px] flex-col gap-3 rounded-[14px] bg-paper-2 p-3 sm:p-4">
        <p className="px-1 text-[12.5px] text-mute">Ticket #4821 · Checkout fails on Studio plan</p>
        <ul className="grid gap-2" aria-live="polite">
          {msgs.map((m) => (
            <li key={m.id} className={m.me ? "ml-auto max-w-[85%]" : "mr-auto max-w-[85%]"}>
              <p className={m.me ? "text-right text-[11.5px] text-mute" : "text-[11.5px] text-mute"}>{m.who}</p>
              <div className={m.me ? "mt-1 rounded-[12px] bg-ink px-3 py-2 text-[13.5px] text-paper" : "mt-1 rounded-[12px] bg-paper px-3 py-2 text-[13.5px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"}>
                {m.text && <p>{m.text}</p>}
                {m.files?.map((f) => (
                  <p key={f} className="mt-1 truncate text-[12px] opacity-80">
                    Attached · {f}
                  </p>
                ))}
              </div>
            </li>
          ))}
        </ul>
        <AttachComposer
          onUpload={upload}
          placeholder="Reply to Sekar…"
          label="Reply"
          onSend={(text, files) => setMsgs((list) => [...list, { id: list.length + 1, who: "You", me: true, text, files: files.map((f) => f.name) }])}
        />
      </div>
    </div>
  );
}
