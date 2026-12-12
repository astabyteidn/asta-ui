import Link from "next/link";
import { Fit } from "@/components/ui-site/KitGrid";
import { Live } from "@/components/ui-site/Live";
import { uiItems } from "@/lib/ui-catalog";

/**
 * `w` is the design width of a kit demo, scaled down to its tile. Motion lab blocks have none: they fill the tile.
 * `wide` tiles stay off phones: the table needs 650px, so a phone shows it cut off or too small to read.
 */
const TILES: { slug: string; w?: number; big?: boolean; wide?: boolean }[] = [
  { slug: "data-table", w: 900, big: true, wide: true },
  { slug: "now-playing" },
  { slug: "add-to-cart" },
  { slug: "dial-knob" },
  { slug: "plan-switcher" },
  { slug: "notification-stack" },
  { slug: "payment-status" },
  { slug: "inbox", w: 900, big: true },
  { slug: "seat-picker" },
  { slug: "card-checkout" },
  { slug: "split-bill" },
  { slug: "agent-team" },
];

/** Home: the real components on one wall, ready to press. Each tile is a frame with the demo set into it. */
export default function Wall() {
  const bySlug = new Map(uiItems.map((i) => [i.slug, i]));
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:auto-rows-[372px] lg:grid-cols-3">
      {TILES.map(({ slug, w, big, wide }) => {
        const item = bySlug.get(slug);
        if (!item) return null;
        return (
          <li key={slug} className={`ui-frame flex flex-col !pb-0 ${big ? "sm:col-span-2 lg:row-span-2" : ""} ${wide ? "max-sm:hidden" : ""}`}>
            <div className={`ui-stage ${w ? "" : "ui-dark"} relative ${big ? "h-[420px] sm:h-[520px]" : "h-[300px]"} lg:h-auto lg:min-h-0 lg:flex-1`}>
              {w ? (
                <Fit width={w}>
                  <Live slug={slug} />
                </Fit>
              ) : (
                <Live slug={slug} />
              )}
            </div>
            <Link href={`/${slug}`} className="group flex h-12 items-center justify-between rounded-[12px] px-2 text-[15px] font-medium text-ink focus-visible:text-accent focus-visible:outline-2 focus-visible:outline-brand">
              {item.title}
              <span className="btn-arrow text-mute transition-colors group-hover:text-ink" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
