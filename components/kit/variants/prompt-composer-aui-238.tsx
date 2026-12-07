"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Button, buttonClass } from "@/components/kit/button";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes aui238-in { from { opacity: 0; transform: translateY(4px) scale(.97) } to { opacity: 1; transform: none } }
@keyframes aui238-pop { from { opacity: 0; transform: translateY(-4px) scale(.98) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .aui238 * { animation: none !important; transition-duration: 1ms !important } }
`;

export interface ContextItem {
  id: string;
  kind: "file" | "url" | "doc";
  label: string;
  /** Muted text in the picker, e.g. a path. */
  detail?: string;
  /** Rough token count of the content. */
  tokens: number;
}

export interface ContextPromptComposerProps {
  /** Context attached when it mounts. */
  defaultContext?: ContextItem[];
  /** What "Add context" offers. */
  available?: ContextItem[];
  onContextChange?: (items: ContextItem[]) => void;
  /** The model’s context window in tokens. Default 32,000. */
  limit?: number;
  /** Starting prompts shown while the field is empty. */
  templates?: { label: string; prompt: string }[];
  /** Called with the text and the attached context. */
  onSend?: (text: string, context: ContextItem[]) => void;
  className?: string;
}

const AVAILABLE: ContextItem[] = [
  { id: "f1", kind: "file", label: "billing.ts", detail: "services/billing", tokens: 3_400 },
  { id: "f2", kind: "file", label: "invoice.tsx", detail: "app/invoices", tokens: 2_100 },
  { id: "d1", kind: "doc", label: "Pricing RFC", detail: "Docs · Rani Putri", tokens: 9_800 },
  { id: "u1", kind: "url", label: "astabyte.com/pricing", detail: "Web page", tokens: 1_600 },
  { id: "d2", kind: "doc", label: "Q4 board deck notes", detail: "Docs · Nadia Rahma", tokens: 18_500 },
];
const TEMPLATES = [
  { label: "Summarize", prompt: "Summarize the attached context in five bullet points." },
  { label: "Find risks", prompt: "List the risks in this change and how to test each one." },
  { label: "Draft release note", prompt: "Write a short release note for customers based on the context." },
];

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : String(n));
const KIND: Record<ContextItem["kind"], string> = {
  file: "M4 1.5h5.5l3 3v10h-8.5zM9.5 1.5v3h3",
  doc: "M3.5 2h9v12h-9zM6 5.5h4M6 8h4M6 10.5h2.5",
  url: "M7 9a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2l-.8.8M9 7a3 3 0 0 0-4.2 0l-2 2A3 3 0 0 0 7 13.2l.8-.8",
};
const Svg = ({ d, className = "size-3.5" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cx("shrink-0", className)}>
    <path d={d} />
  </svg>
);

/**
 * aui-238 · A composer that shows what the model will read. Attached files, docs and pages sit as chips with
 * their token cost, a meter adds them up against the context window, and Send stays off with a plain reason
 * once you go over. Add context from a searchable picker, and start from a template when the field is empty.
 */
export function ContextPromptComposer({ defaultContext, available = AVAILABLE, onContextChange, limit = 32_000, templates = TEMPLATES, onSend, className }: ContextPromptComposerProps) {
  const uid = useId();
  const [items, setItems] = useState<ContextItem[]>(defaultContext ?? available.slice(0, 2));
  const [text, setText] = useState("");
  const [picker, setPicker] = useState(false);
  const [query, setQuery] = useState("");
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const addBtn = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!picker) return;
    search.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setPicker(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [picker]);

  const change = (next: ContextItem[]) => {
    setItems(next);
    onContextChange?.(next);
  };
  const options = available.filter((a) => !items.some((i) => i.id === a.id) && `${a.label} ${a.detail ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const used = items.reduce((n, i) => n + i.tokens, 0) + Math.ceil(text.length / 4);
  const over = used - limit;
  const ratio = Math.min(1, used / limit);
  const canSend = text.trim().length > 0 && over <= 0;

  const closePicker = () => {
    setPicker(false);
    setQuery("");
    addBtn.current?.focus();
  };
  const add = (it: ContextItem) => {
    change([...items, it]);
    setQuery("");
    setHi(0);
    setPicker(false);
    area.current?.focus();
  };
  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (options.length) setHi((h) => (h + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (options[hi]) add(options[hi]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closePicker();
    }
  };
  const send = () => {
    if (!canSend) return;
    onSend?.(text.trim(), items);
    setText("");
  };

  return (
    <div ref={root} className={cx("aui238 relative w-full rounded-[14px] bg-paper transition-[box-shadow] duration-200 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] focus-within:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-brand)_55%,transparent),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_12%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <style href="asta-aui238" precedence="asta">{CSS}</style>
      <div className="flex flex-wrap items-center gap-1.5 px-3.5 pt-3.5">
        <ul className="contents" aria-label="Attached context">
          {items.map((it) => (
            <li key={it.id} className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-[7px] bg-paper-2 pl-2 pr-0.5 text-[12.5px] text-ink shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] animate-[aui238-in_.25s_cubic-bezier(.16,1,.3,1)_both]">
              <Svg d={KIND[it.kind]} className="size-3.5 text-mute" />
              <span className="max-w-[140px] truncate">{it.label}</span>
              <span className="tabular-nums text-mute">{k(it.tokens)}</span>
              <button
                type="button"
                aria-label={`Remove ${it.label}`}
                onClick={() => change(items.filter((x) => x.id !== it.id))}
                className="flex size-6 items-center justify-center rounded-[6px] text-mute outline-none transition-[background-color,color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_8%,transparent)] hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <Svg d="m4.5 4.5 7 7M11.5 4.5l-7 7" className="size-3" />
              </button>
            </li>
          ))}
        </ul>
        <button
            ref={addBtn}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={picker}
            onClick={() => (picker ? closePicker() : setPicker(true))}
            className={buttonClass({ variant: "outline", size: "xs" })}
          >
            <Svg d="M8 3.5v9M3.5 8h9" className="size-3" />
            Add context
          </button>
      </div>

      {picker && (
        <div className="absolute left-3 top-12 z-30 w-[min(300px,calc(100%-24px))] rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_2px_4px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_18px_40px_-12px_color-mix(in_srgb,var(--color-ink)_26%,transparent)] animate-[aui238-pop_.2s_cubic-bezier(.16,1,.3,1)_both]">
          <label htmlFor={`${uid}-s`} className="sr-only">
            Search files, docs and pages
          </label>
          <input
            ref={search}
            id={`${uid}-s`}
            role="combobox"
            aria-expanded="true"
            aria-controls={`${uid}-lb`}
            aria-activedescendant={options[hi] ? `${uid}-o-${options[hi].id}` : undefined}
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHi(0);
            }}
            onKeyDown={onSearchKey}
            placeholder="Search, e.g. pricing"
            className="h-9 w-full rounded-[8px] bg-paper-2 px-2.5 text-[16px] text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] placeholder:text-mute sm:text-[13px]"
          />
          <ul id={`${uid}-lb`} role="listbox" aria-label="Context you can add" className="mt-1 max-h-56 overflow-y-auto overscroll-contain">
            {options.length === 0 && <li className="px-2.5 py-3 text-[12.5px] text-mute">{query ? `Nothing matches “${query}”.` : "Everything is already attached."}</li>}
            {options.map((o, i) => (
              <li
                key={o.id}
                id={`${uid}-o-${o.id}`}
                role="option"
                aria-selected={i === hi}
                onPointerMove={() => setHi(i)}
                onClick={() => add(o)}
                className={cx("flex cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-2 transition-[background-color] duration-150", i === hi && "bg-paper-2")}
              >
                <Svg d={KIND[o.kind]} className="size-4 text-mute" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] text-ink">{o.label}</span>
                  {o.detail && <span className="block truncate text-[11.5px] text-mute">{o.detail}</span>}
                </span>
                <span className="text-[11.5px] tabular-nums text-mute">{k(o.tokens)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label htmlFor={`${uid}-m`} className="sr-only">
        Message
      </label>
      <textarea
        ref={area}
        id={`${uid}-m`}
        name="message"
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        aria-describedby={`${uid}-meter`}
        placeholder="Ask about the attached context…"
        className="block max-h-[200px] min-h-[64px] w-full resize-none bg-transparent px-4 pt-3 text-[16px] leading-relaxed text-ink outline-none [field-sizing:content] placeholder:text-mute sm:text-[14px]"
      />

      {!text && templates.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-3.5 pb-1" role="group" aria-label="Start from a template">
          {templates.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => {
                setText(t.prompt);
                area.current?.focus();
              }}
              className="h-7 rounded-[7px] bg-paper-2 px-2.5 text-[12.5px] text-ink-2 outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] transition-[background-color,color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_7%,var(--color-paper-2))] hover:text-ink active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div className="mt-1 flex items-center gap-3 px-3.5 pb-3.5 pt-2.5">
        <div id={`${uid}-meter`} className="min-w-0 flex-1" aria-live="polite">
          <div
            role="meter"
            aria-label="Context used"
            aria-valuemin={0}
            aria-valuemax={limit}
            aria-valuenow={Math.min(used, limit)}
            aria-valuetext={`${k(used)} of ${k(limit)} tokens`}
            className="h-1 w-full max-w-[220px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_10%,transparent)]"
          >
            <span
              className={cx("block h-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]", over > 0 ? "bg-[repeating-linear-gradient(90deg,var(--color-ink)_0_4px,color-mix(in_srgb,var(--color-ink)_55%,transparent)_4px_6px)]" : ratio > 0.85 ? "bg-ink" : "bg-brand")}
              style={{ transform: `scaleX(${ratio})` }}
            />
          </div>
          <p className={cx("mt-1 flex items-center gap-1 truncate text-[11.5px] tabular-nums", over > 0 ? "text-ink" : "text-mute")}>
            {over > 0 ? (
              <>
                <span aria-hidden className="flex size-3 shrink-0 items-center justify-center rounded-full bg-ink text-[8px] font-bold text-paper">
                  !
                </span>
                {k(over)} over the limit. Remove context to send.
              </>
            ) : (
              <>
                {k(used)} of {k(limit)} tokens{ratio > 0.85 && " · close to the limit"}
              </>
            )}
          </p>
        </div>
        <Button variant="solid" size="sm" iconOnly onClick={send} disabled={!canSend} aria-label="Send message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 20V4" />
            <path d="m6 10 6-6 6 6" />
          </svg>
        </Button>
      </div>
    </div>
  );
}

export default ContextPromptComposer;
