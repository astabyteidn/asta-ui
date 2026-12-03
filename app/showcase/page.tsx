import type { Metadata } from "next";
import ShowcaseCard from "@/components/showcase/ShowcaseCard";
import { showcase } from "@/lib/showcase";

export const metadata: Metadata = {
  title: "Showcase",
  description: "Whole apps built from the Astabyte UI kit: an agent workspace, a landing page, a dashboard, a project board, mail, checkout and more.",
};

/** The kit put together: live apps made only from its molecules and organisms. */
export default function Showcase() {
  const parts = new Set(showcase.flatMap((s) => s.uses)).size;
  return (
    <div className="px-shell pt-10 sm:pt-16">
      <p className="label text-accent">
        Showcase · {showcase.length} apps · {parts} kit parts
      </p>
      <h1 className="display mt-4 max-w-4xl text-[clamp(2.3rem,5vw,4.25rem)] leading-[0.95]">Whole apps, made from the kit.</h1>
      <p className="mt-6 max-w-xl text-[clamp(1.05rem,1.4vw,1.25rem)] leading-normal text-ink-2">
        Each one is live and built only from Astabyte UI molecules and organisms. Open one to click around, then copy the parts you need.
      </p>

      <div className="mt-14 grid gap-x-8 gap-y-16 lg:grid-cols-2">
        {showcase.map((s, i) => (
          <ShowcaseCard key={s.slug} item={s} big={i === 0} />
        ))}
      </div>
    </div>
  );
}
