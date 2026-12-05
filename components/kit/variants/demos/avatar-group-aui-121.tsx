"use client";

import { useEffect, useRef, useState } from "react";
import { PresenceAvatars, type PresencePerson } from "@/components/kit/variants/avatar-group-aui-121";

const EVERYONE: PresencePerson[] = [
  { id: "rani", name: "Rani Putri", state: "editing", where: "Pricing table" },
  { id: "dimas", name: "Dimas Arya", state: "viewing", where: "Intro" },
  { id: "nadia", name: "Nadia Halim", state: "editing", where: "FAQ" },
  { id: "bayu", name: "Bayu Pratama", state: "idle", where: "Intro" },
  { id: "sekar", name: "Sekar Ayu", state: "viewing", where: "Pricing table" },
  { id: "galih", name: "Galih Saputra", state: "viewing", where: "Footer" },
];

export default function Demo() {
  const [count, setCount] = useState(4);
  const [following, setFollowing] = useState<string | null>(null);
  const [live, setLive] = useState(true);
  const box = useRef<HTMLDivElement>(null);

  // Someone joins or leaves every few seconds. Paused offscreen, in a hidden tab, or by the switch.
  useEffect(() => {
    if (!live) return;
    let seen = true;
    const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    if (box.current) io.observe(box.current);
    const id = setInterval(() => {
      if (!seen || document.hidden) return;
      setCount((c) => (c >= EVERYONE.length ? 3 : c + 1));
    }, 2600);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [live]);

  const people = EVERYONE.slice(0, count);
  const followed = people.find((p) => p.id === following);

  return (
    <div ref={box} className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-24px_rgb(0_0_0/0.28)]">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="truncate text-[14px] font-medium text-ink">Pricing page, December</p>
            <p className="text-[12px] text-mute">Astabyte Studio · Docs</p>
          </div>
          <PresenceAvatars people={people} following={following} onFollow={setFollowing} max={3} />
        </header>
        <div className="space-y-3 px-4 py-5 sm:px-5">
          {["Intro", "Pricing table", "FAQ"].map((s) => {
            const here = people.filter((p) => p.where === s && p.state !== "idle");
            const watched = followed?.where === s;
            return (
              <section key={s} className={`rounded-[10px] p-3 transition-[background-color,box-shadow] duration-300 ${watched ? "bg-brand/5 shadow-[inset_0_0_0_1px_var(--color-brand)]" : "bg-paper-2/60"}`}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[13px] font-medium text-ink">{s}</h4>
                  <span className="text-[11.5px] text-mute">{here.length ? here.map((p) => p.name.split(" ")[0]).join(", ") : "Nobody here"}</span>
                </div>
                <div className="mt-2.5 space-y-1.5" aria-hidden>
                  <span className="block h-2 w-[86%] rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]" />
                  <span className="block h-2 w-[64%] rounded-full bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)]" />
                </div>
              </section>
            );
          })}
        </div>
        <footer className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-[12.5px] text-mute sm:px-5">
          <span>Click a face to follow that person.</span>
          <button type="button" aria-pressed={!live} onClick={() => setLive((l) => !l)} className="h-7 rounded-[6px] px-2 font-medium text-ink-2 outline-none hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50">
            {live ? "Pause arrivals" : "Resume arrivals"}
          </button>
        </footer>
      </div>
    </div>
  );
}
