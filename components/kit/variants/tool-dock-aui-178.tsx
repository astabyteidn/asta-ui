"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui178-in { from { opacity: 0; transform: translateY(4px) scale(.96) } to { opacity: 1; transform: none } }
@keyframes aui178-swap { from { opacity: 0; transform: translateX(6px) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui178, .aui178 * { animation: none !important } }
`;

export type TextMark = "bold" | "italic" | "underline" | "strike" | "code";
export type TextBlock = "p" | "h1" | "h2";

export interface SelectionToolbarProps {
  /** Marks that are on for the current selection. */
  marks?: TextMark[];
  onToggleMark?: (mark: TextMark) => void;
  block?: TextBlock;
  onBlockChange?: (block: TextBlock) => void;
  /** The selection’s link, if it has one. */
  link?: string | null;
  /** Called with a full https URL, or null to remove the link. */
  onLinkChange?: (url: string | null) => void;
  /** Shows an "Ask AI" button at the end. */
  onAsk?: () => void;
  label?: string;
  className?: string;
}

const MARKS: { id: TextMark; label: string; key: string; icon: ReactNode }[] = [
  { id: "bold", label: "Bold", key: "Control+B", icon: <span className="text-[14px] font-bold">B</span> },
  { id: "italic", label: "Italic", key: "Control+I", icon: <span className="font-serif text-[15px] italic">I</span> },
  { id: "underline", label: "Underline", key: "Control+U", icon: <span className="text-[14px] underline underline-offset-2">U</span> },
  { id: "strike", label: "Strikethrough", key: "Control+Shift+X", icon: <span className="text-[14px] line-through">S</span> },
  { id: "code", label: "Inline code", key: "Control+E", icon: <span className="font-mono text-[12.5px]">{"</>"}</span> },
];
const BLOCKS: { id: TextBlock; label: string; short: string }[] = [
  { id: "p", label: "Body text", short: "Text" },
  { id: "h1", label: "Heading 1", short: "H1" },
  { id: "h2", label: "Heading 2", short: "H2" },
];

const toUrl = (v: string) => {
  const t = v.trim();
  if (!t) return null;
  try {
    const u = new URL(/^[a-z]+:\/\//i.test(t) ? t : `https://${t}`);
    return /\./.test(u.hostname) && (u.protocol === "https:" || u.protocol === "http:") ? u.href : null;
  } catch {
    return null;
  }
};

const BTN =
  "relative flex h-8 min-w-8 items-center justify-center rounded-[8px] px-2 text-[13px] text-ink-2 outline-none transition-[background-color,color,transform,box-shadow] duration-150 hover:bg-paper-2/70 hover:text-ink active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand/50 aria-pressed:bg-paper aria-pressed:text-ink aria-pressed:shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]";

/**
 * aui-178 · The small toolbar that floats over selected text. Switch the block type, toggle marks, add a link
 * in place (the bar turns into a URL field, Enter applies, Escape goes back) and hand the text to an assistant.
 * It is one toolbar for Tab: ← → move inside it, Home and End jump to the ends.
 */
export function SelectionToolbar({ marks: marksProp, onToggleMark, block: blockProp, onBlockChange, link: linkProp, onLinkChange, onAsk, label = "Text formatting", className }: SelectionToolbarProps) {
  const uid = useId();
  const [innerMarks, setInnerMarks] = useState<TextMark[]>([]);
  const [innerBlock, setInnerBlock] = useState<TextBlock>("p");
  const [innerLink, setInnerLink] = useState<string | null>(null);
  const marks = marksProp ?? innerMarks;
  const block = blockProp ?? innerBlock;
  const link = linkProp === undefined ? innerLink : linkProp;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [bad, setBad] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const linkBtn = useRef<HTMLButtonElement>(null);
  const [focusAt, setFocusAt] = useState(0);
  const [backToLink, setBackToLink] = useState(false);

  useEffect(() => {
    if (editing) field.current?.focus();
    else if (backToLink) linkBtn.current?.focus();
  }, [editing, backToLink]);

  const toggle = (m: TextMark) => {
    if (!marksProp) setInnerMarks((x) => (x.includes(m) ? x.filter((y) => y !== m) : [...x, m]));
    onToggleMark?.(m);
  };
  const setBlock = (b: TextBlock) => {
    if (!blockProp) setInnerBlock(b);
    onBlockChange?.(b);
  };
  const setLink = (u: string | null) => {
    if (linkProp === undefined) setInnerLink(u);
    onLinkChange?.(u);
  };

  const openLink = () => {
    setDraft(link ?? "");
    setBad(false);
    setBackToLink(false);
    setEditing(true);
  };
  const closeLink = () => {
    setEditing(false);
    setBackToLink(true);
  };
  const apply = () => {
    const u = toUrl(draft);
    if (!u) return setBad(true);
    setLink(u);
    closeLink();
  };

  // Roving focus over every button in the bar.
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (editing) return;
    const all = [...(bar.current?.querySelectorAll<HTMLButtonElement>("[data-tb]") ?? [])];
    const i = all.findIndex((b) => b === document.activeElement);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % all.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + all.length) % all.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = all.length - 1;
    if (n < 0) return;
    e.preventDefault();
    setFocusAt(n);
    all[n]?.focus();
  };

  // Fixed positions in the bar: blocks, marks, link, ask.
  const tab = (me: number) => ({ "data-tb": "", tabIndex: me === focusAt ? 0 : -1, onFocus: () => setFocusAt(me) });
  const sep = <span aria-hidden className="mx-1 h-4 w-px shrink-0 bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]" />;
  // Toggle buttons sit in a recessed well so the pressed ones read as raised keys.
  const well = "flex shrink-0 gap-0.5 rounded-[9px] bg-paper-2 p-0.5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]";

  return (
    <div
      ref={bar}
      role="toolbar"
      aria-label={label}
      onKeyDown={onKey}
      className={cx(
        "aui178 inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[12px] bg-paper p-1 [scrollbar-width:none] shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_20px_44px_-16px_color-mix(in_srgb,var(--color-ink)_28%,transparent)] animate-[aui178-in_.25s_cubic-bezier(.16,1,.3,1)_both]",
        className,
      )}
    >
      <style href="asta-aui178" precedence="asta">{CSS}</style>
      {editing ? (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            apply();
          }}
          className="flex items-center gap-1 animate-[aui178-swap_.22s_cubic-bezier(.16,1,.3,1)_both]"
        >
          <label htmlFor={`${uid}-url`} className="sr-only">
            Link URL
          </label>
          <input
            ref={field}
            id={`${uid}-url`}
            type="url"
            name="url"
            inputMode="url"
            autoComplete="url"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setBad(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                closeLink();
              }
            }}
            aria-invalid={bad}
            aria-describedby={bad ? `${uid}-err` : undefined}
            placeholder="astabyte.com/pricing"
            className="h-8 w-[min(220px,52vw)] rounded-[8px] bg-paper-2 px-2.5 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] placeholder:text-mute focus-visible:ring-2 focus-visible:ring-brand/50 aria-invalid:ring-2 aria-invalid:ring-ink sm:text-[13px]"
          />
          {bad && (
            <span id={`${uid}-err`} className="sr-only">
              Enter a web address like astabyte.com/pricing.
            </span>
          )}
          <Button type="submit" variant="solid" size="sm">
            Apply link
          </Button>
          {link && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setLink(null);
                closeLink();
              }}
            >
              Remove link
            </Button>
          )}
          <span className="hidden whitespace-nowrap px-1 text-[11.5px] text-mute sm:inline">{bad ? "Not a web address" : "Esc to go back"}</span>
        </form>
      ) : (
        <>
          <div role="group" aria-label="Block type" className={well}>
            {BLOCKS.map((b, i) => (
              <button key={b.id} type="button" {...tab(i)} aria-pressed={block === b.id} aria-label={b.label} onClick={() => setBlock(b.id)} className={cx(BTN, "font-medium")}>
                {b.short}
              </button>
            ))}
          </div>
          {sep}
          <div role="group" aria-label="Text style" className={well}>
            {MARKS.map((m, i) => (
              <button key={m.id} type="button" {...tab(BLOCKS.length + i)} aria-pressed={marks.includes(m.id)} aria-label={m.label} aria-keyshortcuts={m.key} onClick={() => toggle(m.id)} className={BTN}>
                {m.icon}
              </button>
            ))}
          </div>
          {sep}
          <button ref={linkBtn} type="button" {...tab(BLOCKS.length + MARKS.length)} aria-pressed={!!link} aria-label={link ? `Edit link, ${link}` : "Add link"} onClick={openLink} className={BTN}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden className="size-4">
              <path d="M7 9a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2l-.8.8M9 7a3 3 0 0 0-4.2 0l-2 2A3 3 0 0 0 7 13.2l.8-.8" />
            </svg>
          </button>
          {onAsk && (
            <>
              {sep}
              <button type="button" {...tab(BLOCKS.length + MARKS.length + 1)} onClick={onAsk} className={cx(BTN, "gap-1.5 whitespace-nowrap font-medium text-brand hover:bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)] hover:text-brand")}>
                <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className="size-3.5">
                  <path d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8l5.1-1.4z" />
                </svg>
                Ask AI
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default SelectionToolbar;
