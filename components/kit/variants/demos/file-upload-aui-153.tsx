"use client";

import { useState } from "react";
import { AttachComposer } from "@/components/kit/variants/file-upload-aui-153";

type Msg = { id: number; who: string; initials: string; time: string; me?: boolean; text: string; files?: { name: string; size: string }[] };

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

const kb = (n: number) => (n < 1024 ** 2 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);

const CARD =
  "rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]";

export default function Demo() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, who: "Sekar Ayu", initials: "SA", time: "09:14", text: "Hi Rani, could you send the invoice and a screenshot of the error you see at checkout?" },
  ]);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className={`w-full max-w-[560px] ${CARD}`}>
        <header className="flex items-center justify-between gap-3 px-5 pb-4 pt-5 sm:px-6">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[15px] font-medium tracking-[-0.015em] text-ink">
              <span className="truncate">Checkout fails on Studio plan</span>
            </p>
            <p className="mt-0.5 text-[13px] text-mute">
              Ticket <span className="tabular-nums">#4821</span> · Astabyte Support
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)]" />
            Open
          </span>
        </header>

        <ul className="grid gap-4 px-5 pb-4 sm:px-6" aria-live="polite">
          {msgs.map((m) => (
            <li key={m.id} className={m.me ? "flex flex-row-reverse gap-2.5" : "flex gap-2.5"}>
              <span aria-hidden className={m.me ? "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[11px] font-medium text-paper" : "grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-[11px] font-medium text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"}>
                {m.initials}
              </span>
              <div className={m.me ? "flex min-w-0 max-w-[80%] flex-col items-end" : "min-w-0 max-w-[80%]"}>
                <p className="text-[12px] text-mute">
                  <span className="font-medium text-ink">{m.who}</span> · <span className="tabular-nums">{m.time}</span>
                </p>
                <div className={m.me ? "mt-1 rounded-[12px] rounded-tr-[4px] bg-ink px-3.5 py-2.5 text-[13.5px] leading-relaxed text-paper" : "mt-1 rounded-[12px] rounded-tl-[4px] bg-paper-2 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"}>
                  {m.text && <p className="text-pretty">{m.text}</p>}
                  {!!m.files?.length && (
                    <ul className={m.text ? "mt-2 grid gap-1" : "grid gap-1"}>
                      {m.files.map((f) => (
                        <li key={f.name} className="flex items-center gap-2 text-[12px]">
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 opacity-70" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M15.36 8.64L8.29 15.71A1.88 1.88 0 0 0 10.94 18.36L18.01 11.29A3.75 3.75 0 0 0 12.71 5.99L3.16 15.54" />
                          </svg>
                          <span className="min-w-0 truncate">{f.name}</span>
                          <span className="shrink-0 tabular-nums opacity-70">{f.size}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="rounded-b-[14px] bg-paper-2 p-3 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--color-ink)_6%,transparent)] sm:p-4">
          <AttachComposer
            onUpload={upload}
            placeholder="Reply to Sekar…"
            label="Reply"
            onSend={(text, files) =>
              setMsgs((list) => [
                ...list,
                {
                  id: list.length + 1,
                  who: "You",
                  initials: "RP",
                  time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(".", ":"),
                  me: true,
                  text,
                  files: files.map((f) => ({ name: f.name, size: kb(f.size) })),
                },
              ])
            }
          />
        </div>
      </div>
    </div>
  );
}
