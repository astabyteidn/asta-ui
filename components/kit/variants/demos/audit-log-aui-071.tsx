"use client";

import { useEffect, useRef, useState } from "react";
import { LiveAuditFeed, type FeedEvent } from "@/components/kit/variants/audit-log-aui-071";

const POOL: Omit<FeedEvent, "id" | "at">[] = [
  { actor: { name: "Rani Putri" }, action: "invited", target: "dimas@astabyte.com", category: "members" },
  { actor: { name: "Dimas Arya" }, action: "created an API key", target: "Zapier sync", category: "api", meta: "ab_live_…3f2" },
  { actor: { name: "Nadia Halim" }, action: "changed the plan to", target: "Team", category: "billing" },
  { actor: { name: "Laras Wibowo" }, action: "turned on two-step sign-in", category: "security" },
  { actor: { name: "Bayu Santoso" }, action: "signed in from a new device", category: "security", meta: "103.28.12.4" },
  { actor: { name: "Rani Putri" }, action: "downloaded invoice", target: "INV-1042", category: "billing" },
  { actor: { name: "Sekar Lestari" }, action: "joined the workspace", category: "members" },
  { actor: { name: "Dimas Arya" }, action: "revoked an API key", target: "Old staging", category: "api", meta: "ab_test_…9c1" },
];

const BASE = Date.parse("2026-12-05T02:00:00Z");
const make = (n: number): FeedEvent => ({ ...POOL[n % POOL.length], id: `e${n}`, at: new Date(BASE + n * 47_000).toISOString() });

export default function Demo() {
  const [events, setEvents] = useState<FeedEvent[]>(() => Array.from({ length: 6 }, (_, i) => make(5 - i)));
  const [opened, setOpened] = useState<FeedEvent | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const count = useRef(6);

  // A new event every few seconds, only while the demo is on screen and the tab is visible.
  useEffect(() => {
    let id: ReturnType<typeof setInterval> | null = null;
    let seen = false;
    const sync = () => {
      const run = seen && !document.hidden;
      if (run && !id) id = setInterval(() => setEvents((es) => [make(count.current++), ...es].slice(0, 40)), 2600);
      if (!run && id) {
        clearInterval(id);
        id = null;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    if (box.current) io.observe(box.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (id) clearInterval(id);
    };
  }, []);

  return (
    <div ref={box} className="flex min-h-[460px] w-full flex-col items-center justify-center gap-3 p-5 sm:p-8">
      <LiveAuditFeed events={events} title="Astabyte activity" onOpen={setOpened} />
      <p className="max-w-[400px] text-center text-[12.5px] text-mute" aria-live="polite">
        {opened ? `${opened.actor.name} ${opened.action}${opened.target ? ` ${opened.target}` : ""}. Event ${opened.id}.` : "Scroll the feed or pause it. New events keep coming."}
      </p>
    </div>
  );
}
