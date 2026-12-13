import type { CSSProperties } from "react";
import Icon from "@/components/icons/Icon";
import type { CoreIconName } from "@/components/icons/core";
import { ILLUSTRATIONS } from "@/components/illustrations/illustrations";
import { ISO_SCENES } from "@/components/isometric/scenes";
import { LOGOS } from "@/components/logos/logos";

const ICONS: CoreIconName[] = ["sparkle", "wallet", "bell", "chart", "shield", "rocket"];
const BRANDS = ["github", "figma", "stripe", "vercel", "linear", "notion"];

// The same SVG can also be on the page under the menu, so its ids get a suffix.
const own = (svg = "") => svg.replace(/(id="|url\(#)([\w-]+)/g, "$1$2-nav");
const fill = "absolute inset-0 [&>svg]:h-full [&>svg]:w-full";

/**
 * The previews in the header's Assets menu, built on the server so the menu ships only these few SVGs and not the
 * whole logo, scene and illustration sets.
 */
export function assetsArt() {
  return {
    icons: (
      <span className="grid h-full grid-cols-3 place-items-center px-6 py-5">
        {ICONS.map((n) => (
          <Icon key={n} name={n} className={`h-5 w-5 ${n === "sparkle" ? "text-brand" : "text-ink-2"}`} />
        ))}
      </span>
    ),
    logos: (
      <span className="grid h-full grid-cols-3 place-items-center px-6 py-5 text-ink-2">
        {LOGOS.filter((l) => BRANDS.includes(l.slug)).map((l) => (
          <svg key={l.slug} viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">
            <path d={l.path} />
          </svg>
        ))}
      </span>
    ),
    isometric: (
      <span
        className={`${fill} p-2`}
        style={{ "--iso-paper": "var(--color-paper-2)", "--iso-accent": "var(--color-brand)", "--iso-t": "20%", "--iso-l": "11%", "--iso-r": "5%" } as CSSProperties}
        dangerouslySetInnerHTML={{ __html: own(ISO_SCENES.find((s) => s.slug === "transfer")?.svg) }}
      />
    ),
    illustrations: (
      <span
        className={fill}
        style={{ "--ill-paper": "var(--color-paper-2)", "--ill-wash": "var(--color-brand)" } as CSSProperties}
        dangerouslySetInnerHTML={{ __html: own(ILLUSTRATIONS.find((s) => s.slug === "springs")?.svg) }}
      />
    ),
  };
}
