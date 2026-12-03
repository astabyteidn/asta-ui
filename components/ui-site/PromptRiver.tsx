import Link from "next/link";

/** What people type, and the parts the skill reaches for. Every slug is checked against the catalogue by the page. */
export type PromptLine = { ask: string; slugs: string[] };

/**
 * Real-sounding requests drifting upward, each pointing at the components the agent installs for it. A CSS loop on
 * transform only. It pauses on hover, with the site's motion switch, and stops under reduced motion.
 */
export default function PromptRiver({ lines }: { lines: PromptLine[] }) {
  const row = (l: PromptLine, i: number, copy: boolean) => (
    <li key={`${copy ? "b" : "a"}${i}`} aria-hidden={copy || undefined} className="flex min-w-0 items-baseline gap-2 whitespace-nowrap py-[7px] font-mono text-[12.5px]">
      <span className="text-mute">&gt;</span>
      <span className="min-w-0 truncate text-ink-2">{l.ask}</span>
      <span className="shrink-0 text-mute">→</span>
      <span className="flex shrink-0 gap-1.5">
      {l.slugs.map((s, j) =>
        copy ? (
          <span key={s} className="text-accent">
            {s}
            {j < l.slugs.length - 1 ? "," : ""}
          </span>
        ) : (
          <Link key={s} href={`/${s}`} className="text-accent hover:underline">
            {s}
            {j < l.slugs.length - 1 ? "," : ""}
          </Link>
        ),
      )}
      </span>
    </li>
  );
  return (
    <div className="ui-river relative h-full overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_18%,#000_82%,transparent)]">
      <ul className="ui-river-track">
        {lines.map((l, i) => row(l, i, false))}
        {lines.map((l, i) => row(l, i, true))}
      </ul>
    </div>
  );
}
