"use client";

import { useState, type CSSProperties, type DragEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const EASE = "ease-[cubic-bezier(.16,1,.3,1)]";
const CSS = `@media (prefers-reduced-motion: reduce) { .aui174 * { transition-duration: 0s !important } }`;

export interface FolderCardProps {
  name: string;
  /** How many files and folders are inside. */
  count: number;
  /** Already formatted, e.g. "1.2 GB". */
  size?: string;
  /** Already formatted, e.g. "Edited yesterday". */
  updated?: string;
  /** Up to three previews peeking out: image URLs or any node. */
  previews?: (string | ReactNode)[];
  /** Names of people it is shared with. Shown as initials. */
  people?: string[];
  access?: "private" | "shared" | "link";
  /** Makes the card a link. */
  href?: string;
  onOpen?: () => void;
  /** Lets files be dropped on the folder. Called with the dropped files. */
  onDropFiles?: (files: File[]) => void;
  className?: string;
}

const ACCESS = {
  private: { label: "Only you", d: "M4.5 7V5.5a3.5 3.5 0 0 1 7 0V7M3.5 7h9v6.5h-9z" },
  shared: { label: "Shared", d: "M6 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM1.5 13.5c.4-2.2 2.2-3.5 4.5-3.5s4.1 1.3 4.5 3.5M11 2.8a2.3 2.3 0 0 1 0 4.4M12.5 10.3c1 .5 1.8 1.6 2 3.2" },
  link: { label: "Anyone with the link", d: "M6.5 9.5 9.5 6.5M7 4.5l1-1a2.8 2.8 0 0 1 4 4l-1 1M9 11.5l-1 1a2.8 2.8 0 0 1-4-4l1-1" },
};

const initials = (n: string) =>
  n
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

// Where each sheet rests and where it goes when the folder opens.
const SHEETS = [
  { rest: "translate(-14px, 10px) rotate(-6deg)", open: "translate(-30px, -14px) rotate(-12deg)" },
  { rest: "translate(14px, 8px) rotate(5deg)", open: "translate(30px, -12px) rotate(11deg)" },
  { rest: "translate(0, 4px)", open: "translate(0, -22px)" },
];

/**
 * aui-174 · A folder in a file browser. Its first files peek out of the pocket and fan up on hover or focus,
 * the footer shows count, size and who can see it, and files dropped on it are moved in.
 */
export function FolderCard({ name, count, size, updated, previews = [], people = [], access = "private", href, onOpen, onDropFiles, className }: FolderCardProps) {
  const [over, setOver] = useState(false);
  const [dropped, setDropped] = useState(0);
  const a = ACCESS[access];
  const sheets = previews.slice(0, 3);

  const drop = (e: DragEvent) => {
    if (!onDropFiles) return;
    e.preventDefault();
    setOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) {
      onDropFiles(files);
      setDropped(files.length);
    }
  };

  const hit = href ? (
    <a href={href} className="absolute inset-0 z-[3] rounded-[inherit] outline-none" aria-label={`Open folder ${name}, ${count} items`} />
  ) : onOpen ? (
    <button type="button" onClick={onOpen} className="absolute inset-0 z-[3] cursor-pointer rounded-[inherit] outline-none" aria-label={`Open folder ${name}, ${count} items`} />
  ) : null;

  return (
    <div
      onDragOver={(e) => {
        if (!onDropFiles) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
      }}
      onDrop={drop}
      data-over={over}
      className={cx(
        "aui174 group/fold relative overflow-hidden rounded-[14px] bg-paper transition-[box-shadow] duration-200",
        over
          ? "shadow-[inset_0_0_0_2px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
          : "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] hover:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_16px_36px_-14px_color-mix(in_srgb,var(--color-ink)_26%,transparent)] has-[:focus-visible]:shadow-[inset_0_0_0_2px_var(--color-brand)]",
        className,
      )}
    >
      <style href="asta-aui174" precedence="asta">{CSS}</style>
      {hit}

      {/* The folder itself. */}
      <div className="relative m-1.5 h-[148px] overflow-hidden rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
        <div className="absolute inset-x-6 bottom-0 top-5">
          {/* Back panel with its tab. */}
          <div className="absolute inset-0 rounded-[10px] rounded-tl-none bg-[color-mix(in_srgb,var(--color-ink)_16%,var(--color-paper-2))]" />
          <div className="absolute -top-2.5 left-0 h-3 w-[38%] rounded-t-[7px] bg-[color-mix(in_srgb,var(--color-ink)_16%,var(--color-paper-2))]" />

          {/* Sheets that peek out. */}
          <div className="absolute inset-x-0 bottom-6 top-3 flex justify-center">
            {(sheets.length ? sheets : count ? [null, null] : []).map((p, i) => {
              const pose = SHEETS[sheets.length === 1 ? 2 : i]!;
              return (
                <span
                  key={i}
                  aria-hidden
                  className={cx(
                    "absolute top-0 h-[92px] w-[44%] max-w-[120px] overflow-hidden rounded-[6px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_8px_16px_-8px_color-mix(in_srgb,var(--color-ink)_30%,transparent)] transition-[transform] duration-500 will-change-transform",
                    "[transform:var(--rest)] group-hover/fold:[transform:var(--open)] group-has-[:focus-visible]/fold:[transform:var(--open)] group-data-[over=true]/fold:[transform:var(--open)]",
                    EASE,
                  )}
                  style={{ "--rest": pose.rest, "--open": pose.open } as CSSProperties}
                >
                  {typeof p === "string" ? (
                    <img src={p} alt="" width={240} height={184} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                  ) : p ? (
                    p
                  ) : (
                    <span className="grid gap-1.5 p-2.5">
                      <span className="h-1.5 w-3/4 rounded-full bg-paper-2" />
                      <span className="h-1.5 w-full rounded-full bg-paper-2" />
                      <span className="h-1.5 w-2/3 rounded-full bg-paper-2" />
                    </span>
                  )}
                </span>
              );
            })}
          </div>

          {/* The pocket. It tips forward as the folder opens. */}
          <div
            className={cx("absolute inset-x-0 bottom-0 h-[58%] origin-bottom rounded-[10px] bg-[linear-gradient(180deg,var(--color-paper)_0%,color-mix(in_srgb,var(--color-ink)_5%,var(--color-paper))_100%)] shadow-[inset_0_1px_0_var(--color-highlight),0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_-6px_16px_-10px_rgb(0_0_0/0.25)] transition-[transform] duration-500 [transform:perspective(500px)_rotateX(0deg)] group-hover/fold:[transform:perspective(500px)_rotateX(-16deg)] group-has-[:focus-visible]/fold:[transform:perspective(500px)_rotateX(-16deg)] group-data-[over=true]/fold:[transform:perspective(500px)_rotateX(-16deg)]", EASE)}
          >
            <span className="absolute bottom-2.5 left-3 rounded-[5px] bg-paper/80 px-1.5 text-[11px] font-medium leading-[18px] tabular-nums text-ink-2">{count ? `${count} items` : "Empty"}</span>
          </div>
        </div>
        {over && (
          <span className="absolute inset-x-0 top-2 z-[2] flex justify-center">
            <span className="truncate rounded-[7px] bg-paper px-2 py-0.5 text-[12px] font-medium text-brand shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">Drop to move into {name}</span>
          </span>
        )}
      </div>

      <div className="@container flex items-center gap-3 px-4 pb-3.5 pt-2.5">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{name}</span>
          <span className="mt-0.5 block truncate text-[12px] tabular-nums text-mute" aria-live="polite">
            {dropped ? `✓ Moved ${dropped} ${dropped === 1 ? "file" : "files"} here` : [`${count} items`, size, updated].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {people.length > 0 && (
            <span className="flex" aria-label={`Shared with ${people.join(", ")}`}>
              {people.slice(0, 3).map((p, i) => (
                <span key={p} title={p} aria-hidden className={cx("grid h-6 w-6 place-items-center rounded-full bg-paper-2 text-[9.5px] font-medium text-ink shadow-[0_0_0_2px_var(--color-paper),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]", i > 0 && "-ml-1.5")}>
                  {initials(p)}
                </span>
              ))}
              {people.length > 3 && <span aria-hidden className="-ml-1.5 grid h-6 w-6 place-items-center rounded-full bg-ink text-[9.5px] font-medium tabular-nums text-paper shadow-[0_0_0_2px_var(--color-paper)]">+{people.length - 3}</span>}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[11.5px] text-mute" title={a.label}>
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={a.d} />
            </svg>
            <span className="sr-only @[300px]:not-sr-only">{a.label}</span>
          </span>
        </span>
      </div>
    </div>
  );
}

export default FolderCard;
