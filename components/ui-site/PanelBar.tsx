"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "@/components/icons/Icon";

const GUIDES: Record<string, string> = {
  introduction: "Introduction",
  installation: "Installation",
  skill: "AI agents",
  css: "HTML + CSS",
  prompts: "Prompts",
  changelog: "Changelog",
};

/** The panel's own top bar: where you are, and the page's source on GitHub. */
export default function PanelBar({ titles }: { titles: Record<string, string> }) {
  const slug = usePathname().split("/")[1] ?? "";
  const guide = GUIDES[slug];
  const title = guide ?? titles[slug] ?? slug;
  return (
    <div className="sticky top-14 z-20 flex h-11 items-center gap-2 rounded-t-[14px] border-b border-line bg-white/95 px-4 text-[13px] sm:px-6">
      <Link href="/introduction" className="text-mute transition-colors hover:text-ink">
        {guide ? "Get started" : "Components"}
      </Link>
      <Icon name="chevron-right" className="h-3.5 w-3.5 text-mute/70" />
      <span className="truncate font-medium text-ink">{title}</span>
      <a
        href={`https://github.com/astabyteidn/asta-ui/tree/main/${guide ? `app/(docs)/${slug}` : `components/kit/${slug}.tsx`}`}
        className="ml-auto hidden items-center gap-1.5 rounded-[7px] px-2 py-1 text-mute transition-colors hover:bg-paper-2 hover:text-ink sm:flex"
      >
        <Icon name="code" className="h-3.5 w-3.5" />
        View source
      </a>
    </div>
  );
}
