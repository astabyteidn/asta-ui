"use client";

import Link from "next/link";
import { useState } from "react";
import { Spot } from "@/components/ui-site/Live";

export type BlogCard = {
  slug: string;
  group: string;
  id: string;
  title: string;
  summary: string;
  meta: string;
  /** The post's illustration, one SVG string. */
  art: string;
};

export type BlogTab = { id: string; label: string; lead: string };

/** The blog index: topic tabs and a grid of cards in the same style as the kit and motion lab on the home page. */
export default function BlogGrid({ cards, tabs }: { cards: BlogCard[]; tabs: BlogTab[] }) {
  const [tab, setTab] = useState("all");
  const shown = tab === "all" ? cards : cards.filter((c) => c.group === tab);
  const count = (id: string) => (id === "all" ? cards.length : cards.filter((c) => c.group === id).length);
  const lead = tabs.find((t) => t.id === tab)?.lead;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full gap-1 self-start overflow-x-auto rounded-[10px] bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] p-1 [scrollbar-width:none]" role="tablist" aria-label="Topic">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`flex h-8 shrink-0 items-center gap-2 rounded-[7px] px-3.5 text-[14px] font-medium transition-colors duration-300 ${tab === t.id ? "bg-ink text-paper" : "text-mute hover:text-ink"}`}
            >
              {t.label}
              <span className={`font-mono text-[11.5px] tabular-nums ${tab === t.id ? "text-paper/60" : "text-mute"}`}>{count(t.id)}</span>
            </button>
          ))}
        </div>
        {lead && <p className="text-[15px] text-mute sm:text-right">{lead}</p>}
      </div>

      <div key={tab} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((c, n) => (
          <Spot key={c.slug} className="ui-rise flex flex-col" style={{ animationDelay: `${Math.min(n, 5) * 50}ms` }}>
            {/* Its own layer, so the SVG filters paint once and not again when the spotlight moves. */}
            <div
              aria-hidden
              className="relative ui-stage m-2 mb-0 aspect-[4/3] text-ink [--ill-paper:var(--color-chrome)] [--ill-wash:var(--color-brand)] [transform:translateZ(0)] [&>svg]:absolute [&>svg]:inset-0 [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: c.art }}
            />
            <Link href={`/blog/${c.slug}`} className="relative flex flex-1 items-end justify-between gap-4 px-4 pb-4 pt-4">
              <span className="min-w-0">
                <span className="label flex gap-3 text-mute">
                  <span className="shrink-0 tabular-nums">{c.id}</span>
                  <span className="truncate">{c.meta}</span>
                </span>
                <span className="mt-2 block text-[17px] font-medium leading-snug tracking-[-0.015em]">{c.title}</span>
                <span className="mt-1 line-clamp-2 text-[14px] leading-snug text-mute">{c.summary}</span>
              </span>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--color-ink)_6%,transparent)] text-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-paper">
                <span className="btn-arrow" />
              </span>
            </Link>
          </Spot>
        ))}
      </div>
    </div>
  );
}
