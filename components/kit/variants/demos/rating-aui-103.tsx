"use client";

import { SatisfactionRating } from "@/components/kit/variants/rating-aui-103";

const CHAT = [
  { me: true, text: "My custom domain shows a certificate error since this morning." },
  { me: false, text: "Found it. The CNAME pointed at the old edge. I've moved it, give it two minutes." },
  { me: true, text: "Works now, thank you!" },
];

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="flex w-full max-w-[440px] flex-col gap-3">
        <div className="rounded-[14px] bg-paper-2 p-4 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <p className="flex items-center gap-2 text-[12px] text-mute">
            <span aria-hidden className="grid h-5 w-5 place-items-center rounded-full bg-ink text-[9px] font-medium text-paper">RP</span>
            Rani Putri · Astabyte Support · closed 14:32
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {CHAT.map((m, i) => (
              <li key={i} className={m.me ? "flex justify-end" : "flex"}>
                <span
                  className={
                    m.me
                      ? "max-w-[85%] rounded-[12px] rounded-br-[4px] bg-ink px-3 py-2 text-[13px] leading-snug text-paper shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]"
                      : "max-w-[85%] rounded-[12px] rounded-bl-[4px] bg-paper px-3 py-2 text-[13px] leading-snug text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]"
                  }
                >
                  {m.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <SatisfactionRating onSubmit={() => new Promise((r) => setTimeout(r, 900))} />
      </div>
    </div>
  );
}
