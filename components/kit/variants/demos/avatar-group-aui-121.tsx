"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { PresenceAvatars, type PresencePerson } from "@/components/kit/variants/avatar-group-aui-121";

const COPY: Record<string, string> = {
  Intro: "One plan for small teams, one for growing studios. Every plan starts with a 14-day trial.",
  "Pricing table": "Starter Rp 149.000 per seat. Studio Rp 349.000 per seat, billed yearly.",
  FAQ: "Can I switch plans later? Yes. We prorate the difference on your next invoice.",
};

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
      <div className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]">
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-medium tracking-[-0.015em] text-ink">Pricing page, December</h3>
            <p className="mt-0.5 text-[12px] text-mute">Astabyte Studio · Docs · edited 2m ago</p>
          </div>
          <PresenceAvatars people={people} following={following} onFollow={setFollowing} max={3} />
        </header>
        <div className="space-y-2 px-5 py-5 sm:px-6">
          {["Intro", "Pricing table", "FAQ"].map((s) => {
            const here = people.filter((p) => p.where === s && p.state !== "idle");
            const watched = followed?.where === s;
            return (
              <section key={s} className={`rounded-[10px] px-3.5 py-3 transition-[background-color,box-shadow] duration-300 ${watched ? "bg-[color-mix(in_srgb,var(--color-brand)_5%,var(--color-paper))] shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]"}`}>
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[13px] font-medium tracking-[-0.01em] text-ink">{s}</h4>
                  <span className="truncate text-[11.5px] text-mute">{here.length ? here.map((p) => p.name.split(" ")[0]).join(", ") : "Nobody here"}</span>
                </div>
                <p className="mt-1 text-pretty text-[12.5px] leading-relaxed text-ink-2">{COPY[s]}</p>
              </section>
            );
          })}
        </div>
        <footer className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-[12px] text-mute sm:px-6">
          <span>Click a face to follow that person.</span>
          <Button variant="ghost" size="xs" aria-pressed={!live} onClick={() => setLive((l) => !l)} className="-mr-2">
            {live ? "Pause arrivals" : "Resume arrivals"}
          </Button>
        </footer>
      </div>
    </div>
  );
}
