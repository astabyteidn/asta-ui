import Link from "next/link";
import CopyChip from "@/components/ui-site/CopyChip";
import KitIndex from "@/components/ui-site/KitIndex";
import LitText from "@/components/ui-site/LitText";
import SwapWord from "@/components/ui-site/SwapWord";
import UiGrid from "@/components/ui-site/UiGrid";
import Wall from "@/components/ui-site/Wall";
import { labBlocks } from "@/lib/lab";

const HEADLINE = ["Interfaces", "that", "feel"];
const FEELS = ["alive.", "tactile.", "weighty.", "playful.", "honest."];

const STORY =
  "Most kits look fine in a screenshot, then feel like nothing. **Ours come from client work at Astabyte,** tuned **until they move like real objects,** in code **short enough to read in one sitting.**";

export default function UiHome() {
  return (
    <>
      <section className="px-shell pb-12 pt-10 sm:pb-16 sm:pt-14">
        <Link href="/css" className="ui-rise btn btn-quiet btn-sm max-w-full !pl-1 font-normal text-ink-2">
          <span className="shrink-0 rounded-[5px] bg-accent px-1.5 text-[12px] font-medium leading-5 text-on-brand">New</span>
          <span className="truncate">The whole kit as plain HTML + CSS, for any stack</span>
          <span className="btn-arrow" />
        </Link>
        <h1 className="display mt-8 text-[clamp(2.5rem,5.8vw,5.4rem)] sm:mt-10 leading-[1.02]">
          <span className="sr-only">Interfaces that feel alive.</span>
          {HEADLINE.map((w, i) => (
            <span key={w} className="inline-block overflow-hidden pb-[0.1em] align-bottom" aria-hidden>
              <span className="ui-word mr-[0.24em] inline-block" style={{ animationDelay: `${120 + i * 70}ms` }}>
                {w}
              </span>
            </span>
          ))}
          <span className="inline-block pb-[0.14em] pt-[0.3em] align-bottom">
            <span className="ui-word inline-block" style={{ animationDelay: "330ms" }}>
              <SwapWord words={FEELS} />
            </span>
          </span>
        </h1>
        <div className="mt-6 grid gap-6 sm:mt-8 sm:gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end">
          <div>
            <p className="ui-rise max-w-xl text-[clamp(1.05rem,1.4vw,1.2rem)] leading-relaxed text-ink-2" style={{ animationDelay: "420ms" }}>
              Components and motion, tuned by hand for <b className="font-semibold text-ink">pointer, touch and keys.</b> In React or plain HTML + CSS.
            </p>
            <div className="ui-rise mt-7 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3" style={{ animationDelay: "520ms" }}>
              <Link href="/button" className="btn btn-primary btn-lg">
                <span className="sm:hidden">Components</span>
                <span className="hidden sm:inline">Browse components</span> <span className="btn-arrow" />
              </Link>
              <Link href="/introduction" className="btn btn-quiet btn-lg">
                <span className="sm:hidden">Docs</span>
                <span className="hidden sm:inline">Read the docs</span>
              </Link>
            </div>
          </div>
          <div className="ui-rise" style={{ animationDelay: "600ms" }}>
            <CopyChip text="pnpm dlx asta-ui@latest add button" label="pnpm dlx asta-ui add button" />
          </div>
        </div>
      </section>

      <section id="kit" className="px-shell scroll-mt-20" aria-labelledby="wall">
        <h2 id="wall" className="display mb-6 text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.15]">
          Press, drag, type. <span className="text-mute">These are the real components.</span>
        </h2>
        <Wall />
        <div className="mt-3">
          <KitIndex />
        </div>
      </section>

      <section className="px-shell mt-20" aria-label="Why we made these">
        <LitText text={STORY} className="mx-auto max-w-4xl text-[clamp(1.4rem,2.6vw,2.15rem)] font-normal leading-[1.3] tracking-[-0.02em]" />
        <div className="mt-16 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Physics, not tweens", "Springs and friction, so things settle like objects."],
            ["Every input", "Pointer, touch and keys each get a real path."],
            ["Copy or install", "One command, one package, or one stylesheet."],
            ["Any stack", "React and Tailwind, or plain CSS for any backend."],
          ].map(([t, d], i) => (
            <div key={t} className="ui-panel rounded-[20px] p-6">
              <span className="label tabular-nums text-accent">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-6 text-[18px] font-medium tracking-[-0.01em]">{t}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="components" className="mt-28 scroll-mt-8">
        <div className="px-shell mb-8 flex items-end justify-between gap-6">
          <div>
            <h2 className="display text-[clamp(1.75rem,3.4vw,2.75rem)]">Motion lab</h2>
          </div>
        </div>
        <UiGrid blocks={labBlocks} limit={6} />
      </section>

      <section className="px-shell mt-20" aria-label="Get started">
        <div className="ui-panel relative overflow-hidden rounded-[20px] px-6 py-14 text-center sm:px-12 sm:py-20">
          <p className="label text-accent">Get started</p>
          <h2 className="display mx-auto mt-4 max-w-[16ch] text-[clamp(2.2rem,5vw,4.4rem)] text-ink">Add your first component.</h2>
          <p className="mx-auto mt-4 max-w-md text-[16px] leading-relaxed text-ink-2">One command. The file is yours to change.</p>
          <div className="mx-auto mt-9 flex max-w-xl flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <CopyChip text="pnpm dlx asta-ui@latest init" label="pnpm dlx asta-ui init" />
            </div>
            <Link href="/installation" className="btn btn-primary btn-lg shrink-0 justify-center">
              Installation <span className="btn-arrow" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
