"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ShowcaseMeta } from "@/lib/showcase";
import { kitItems } from "@/lib/kit";

const W = 1280;
const H = 800;
const TITLES = new Map(kitItems.map((k) => [k.slug, k.title]));

/**
 * A live, scaled-down copy of one app. The app runs in an iframe at desktop size, so it lays out as it would on a
 * laptop, and the frame mounts only while the card is near the viewport. The space is kept either way.
 */
export default function ShowcaseCard({ item, big }: { item: ShowcaseMeta; big?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / W));
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (!e.isIntersecting) setReady(false);
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <article className={big ? "lg:col-span-2" : undefined}>
      <Link
        href={`/showcase/${item.slug}`}
        className="group block overflow-hidden rounded-[14px] bg-paper-2 shadow-[inset_0_0_0_1px_var(--color-line)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        <span className="sr-only">Open {item.title}</span>
        <div ref={box} className="relative aspect-[16/10] w-full overflow-hidden">
          {near && scale > 0 && (
            <iframe
              src={`/showcase/${item.slug}`}
              title={`${item.title} preview`}
              tabIndex={-1}
              aria-hidden
              loading="lazy"
              onLoad={() => setReady(true)}
              style={{ width: W, height: H, transform: `scale(${scale})` }}
              className={`pointer-events-none absolute left-0 top-0 origin-top-left border-0 bg-paper transition-opacity duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${ready ? "opacity-100" : "opacity-0"}`}
            />
          )}
          <span className="absolute inset-0 rounded-[14px] shadow-[inset_0_0_0_1px_var(--color-line)]" aria-hidden />
          <span className="btn btn-primary btn-sm absolute bottom-4 right-4 translate-y-1 opacity-0 transition-[opacity,transform] duration-200 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100" aria-hidden>
            Open app <span className="btn-arrow" />
          </span>
        </div>
      </Link>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-[18px] font-medium tracking-[-0.015em]">
          <Link href={`/showcase/${item.slug}`} className="hover:text-brand">
            {item.title}
          </Link>
        </h2>
        <p className="label text-mute">{item.kind}</p>
      </div>
      <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-mute">{item.description}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Built with">
        {item.uses.map((u) => (
          <li key={u}>
            <Link href={`/${u}`} className="inline-flex h-7 items-center rounded-[6px] bg-paper-2 px-2 text-[12.5px] text-ink-2 transition-colors hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,var(--color-paper-2))] hover:text-ink">
              {TITLES.get(u) ?? u}
            </Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
