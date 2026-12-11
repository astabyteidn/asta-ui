"use client";

import { useEffect, useId, useMemo, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import { Avatar } from "@/components/kit/avatar";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export interface ComposerMention {
  id: string;
  label: string;
  type: "file" | "person" | "doc";
  /** Muted text on the right, e.g. a path or a role. */
  hint?: string;
}

export interface ComposerCommand {
  id: string;
  /** Without the slash, e.g. "summarize". */
  label: string;
  hint?: string;
}

export type ComposerPart = { type: "text"; text: string } | { type: "mention"; item: ComposerMention } | { type: "command"; item: ComposerCommand };

export interface ComposerMessage {
  /** Plain text with tokens written as @label and /label. */
  text: string;
  /** Text and tokens in order, for when you need the ids. */
  parts: ComposerPart[];
  files: File[];
}

export interface PromptComposerProps {
  onSend: (message: ComposerMessage) => void;
  /** Called by the Stop button and by Escape while `running`. */
  onStop?: () => void;
  /** The agent is working: Send turns into Stop and a light orbits the border. */
  running?: boolean;
  /** Offered when you type @. */
  mentions?: ComposerMention[];
  /** Offered when you type /. */
  commands?: ComposerCommand[];
  /** A slot in the toolbar, e.g. a `ModelPicker` with variant="chip" side="top". */
  model?: ReactNode;
  placeholder?: string;
  /** Accessible name of the field. Default "Message". */
  label?: string;
  /** `accept` for the file picker. */
  accept?: string;
  /** Bytes. Default 20 MB. */
  maxFileSize?: number;
  disabled?: boolean;
  className?: string;
}

const KEYFRAMES = `@keyframes asta-pc-orbit { from { transform: translate(-50%, -50%) rotate(0turn) } to { transform: translate(-50%, -50%) rotate(1turn) } }
@keyframes asta-pc-fade { from { opacity: 0 } }
@keyframes asta-pc-chip { from { opacity: 0; transform: scale(.92) } }
@keyframes asta-pc-file { from { opacity: 0; transform: translateY(10px) scale(.86) } }
@keyframes asta-pc-menu { from { opacity: 0; transform: translateY(5px) scale(.98) } }
.asta-pc-ring { -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); mask-composite: exclude }
.asta-pc-field:focus { outline: none }
@media (prefers-reduced-motion: reduce) {
  .asta-pc, .asta-pc * { animation: none !important; transition-duration: 0s !important }
  .asta-pc-spin { background: color-mix(in srgb, var(--color-brand) 60%, transparent) !important }
}`;

const EASE = "cubic-bezier(.16,1,.3,1)";
const SPRING = "linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938,1.077 20.4%,1.121 22.5%,1.149 25.5%,1.163,1.154 34.6%,1.017 52.2%,.993 62.5%,.998 85%,1)";
const GLYPH: Record<string, string> = {
  file: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5",
  doc: "M6 3.5h8l4.5 4.5v12.5H6ZM14 3.5V8h4.5M9 13h6M9 16.5h4",
  person: "M8.25 8.5a3.75 3.75 0 1 0 7.5 0a3.75 3.75 0 1 0-7.5 0M5 20a7 7 0 0 1 14 0",
  command: "M4.5 7l5 5-5 5M12 17.5h7.5",
};
const svg = (d: string, cls = "h-3.5 w-3.5") =>
  `<svg viewBox="0 0 24 24" class="${cls} shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
function Icon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

// Token chips live inside the contenteditable field, so they are plain DOM. Classes kept here for Tailwind.
const CHIP = "mx-px inline-flex items-center gap-1 whitespace-nowrap rounded-[5px] px-1.5 align-baseline text-[0.93em] font-medium leading-[1.5] [animation:asta-pc-chip_.2s_cubic-bezier(.16,1,.3,1)]";
const CHIP_MENTION = "bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]";
const CHIP_COMMAND = "bg-brand text-on-brand";
const GROUPS: { type: ComposerMention["type"]; label: string }[] = [
  { type: "file", label: "Files" },
  { type: "person", label: "People" },
  { type: "doc", label: "Docs" },
];

const size = (n: number) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);

type Menu = { kind: "@" | "/"; query: string; x: number };
type Item = { kind: "@"; item: ComposerMention } | { kind: "/"; item: ComposerCommand };

/**
 * The input of an agent app. The field grows as you type. @ opens a mention menu for files, people and docs,
 * / opens commands, and a pick becomes a token chip that Backspace removes in one go. Attach files as chips,
 * put a model picker in the toolbar, and press Enter to send (Shift + Enter for a new line). While the agent
 * works, Send turns into Stop and a band of light orbits the border.
 */
export function PromptComposer({
  onSend,
  onStop,
  running = false,
  mentions = [],
  commands = [],
  model,
  placeholder = "Ask Astabyte to do something…",
  label = "Message",
  accept,
  maxFileSize = 20 * 1024 ** 2,
  disabled,
  className,
}: PromptComposerProps) {
  const [empty, setEmpty] = useState(true);
  const [menu, setMenu] = useState<Menu | null>(null);
  const [active, setActive] = useState(0);
  const [files, setFiles] = useState<{ id: string; file: File }[]>([]);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [drag, setDrag] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const ed = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const trig = useRef<{ node: Text; start: number } | null>(null);
  const dismissed = useRef<{ node: Text; start: number } | null>(null);
  const seq = useRef(0);
  const uid = useId();

  // The orbit only spins while the composer is on screen and the tab is visible.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let seen = true;
    const sync = () => setOnScreen(seen && !document.hidden);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const items: Item[] = useMemo(() => {
    if (!menu) return [];
    const q = menu.query.toLowerCase();
    if (menu.kind === "/") return commands.filter((c) => c.label.toLowerCase().includes(q)).map((item) => ({ kind: "/" as const, item }));
    const hit = mentions.filter((m) => `${m.label} ${m.hint ?? ""}`.toLowerCase().includes(q));
    return GROUPS.flatMap((g) => hit.filter((m) => m.type === g.type)).map((item) => ({ kind: "@" as const, item }));
  }, [menu, mentions, commands]);
  const act = Math.min(active, Math.max(items.length - 1, 0));

  const sync = () => {
    const el = ed.current;
    if (el) setEmpty(!el.textContent && !el.querySelector("[data-token]"));
  };

  // Reads the field into text + tokens.
  const read = (): Omit<ComposerMessage, "files"> => {
    const parts: ComposerPart[] = [];
    let buf = "";
    const flush = () => {
      if (buf) parts.push({ type: "text", text: buf });
      buf = "";
    };
    const walk = (node: Node) => {
      node.childNodes.forEach((c) => {
        if (c.nodeType === 3) buf += (c as Text).data;
        else if (c instanceof HTMLElement && c.dataset.token) {
          flush();
          const id = c.dataset.id!;
          if (c.dataset.token === "/") {
            const item = commands.find((x) => x.id === id) ?? { id, label: c.dataset.label ?? id };
            parts.push({ type: "command", item });
          } else {
            const item = mentions.find((x) => x.id === id) ?? { id, label: c.dataset.label ?? id, type: "doc" as const };
            parts.push({ type: "mention", item });
          }
        } else if (c.nodeName === "BR") buf += "\n";
        else if (c instanceof HTMLElement) {
          if (buf && !buf.endsWith("\n")) buf += "\n";
          walk(c);
        }
      });
    };
    if (ed.current) walk(ed.current);
    flush();
    const text = parts
      .map((p) => (p.type === "text" ? p.text : p.type === "mention" ? `@${p.item.label}` : `/${p.item.label}`))
      .join("")
      .replace(/ /g, " ")
      .trim();
    return { text, parts };
  };

  // Looks at the text before the caret for an @ or / trigger.
  const detect = () => {
    const sel = getSelection();
    const n = sel?.anchorNode;
    if (!sel || !sel.isCollapsed || !n || n.nodeType !== 3 || !ed.current?.contains(n)) return setMenu(null);
    const before = (n as Text).data.slice(0, sel.anchorOffset);
    const m = before.match(/(?:^|\s)([@/])([^\s@/]{0,30})$/);
    const kind = m?.[1] as "@" | "/" | undefined;
    if (!m || !kind || !(kind === "@" ? mentions : commands).length) {
      trig.current = null;
      return setMenu(null);
    }
    const start = sel.anchorOffset - m[2].length - 1;
    if (dismissed.current?.node === n && dismissed.current.start === start) return setMenu(null);
    trig.current = { node: n as Text, start };
    const r = document.createRange();
    r.setStart(n, start);
    r.setEnd(n, start + 1);
    const box = root.current!.getBoundingClientRect();
    const w = Math.min(320, box.width);
    const x = Math.max(0, Math.min(r.getBoundingClientRect().left - box.left - 10, box.width - w));
    if (!menu || menu.kind !== kind || menu.query !== m[2]) setActive(0);
    setMenu({ kind, query: m[2], x });
  };

  const place = (node: Node, offset: number) => {
    const sel = getSelection();
    const r = document.createRange();
    r.setStart(node, offset);
    r.collapse(true);
    sel?.removeAllRanges();
    sel?.addRange(r);
  };

  const insert = (it: Item | undefined) => {
    const t = trig.current;
    const sel = getSelection();
    if (!it || !t || !sel?.anchorNode) return;
    const r = document.createRange();
    r.setStart(t.node, t.start);
    r.setEnd(sel.anchorNode, sel.anchorOffset);
    r.deleteContents();
    const chip = document.createElement("span");
    chip.contentEditable = "false";
    chip.dataset.token = it.kind;
    chip.dataset.id = it.item.id;
    chip.dataset.label = it.item.label;
    chip.className = cx(CHIP, it.kind === "/" ? CHIP_COMMAND : CHIP_MENTION);
    chip.innerHTML = svg(GLYPH[it.kind === "/" ? "command" : (it.item as ComposerMention).type], "h-3 w-3");
    chip.append(it.item.label);
    r.insertNode(chip);
    const space = document.createTextNode(" ");
    chip.after(space);
    place(space, 1);
    trig.current = null;
    setMenu(null);
    sync();
    setStatus(`Added ${it.kind === "/" ? `command /${it.item.label}` : it.item.label}.`);
  };

  // The token right before (or after) the caret, if any.
  const nextToken = (dir: -1 | 1): HTMLElement | null => {
    const sel = getSelection();
    if (!sel?.isCollapsed || !sel.anchorNode) return null;
    const n = sel.anchorNode;
    const off = sel.anchorOffset;
    let sib: Node | null;
    if (n.nodeType === 3) {
      if (dir < 0 ? off > 0 : off < (n as Text).length) return null;
      sib = dir < 0 ? n.previousSibling : n.nextSibling;
    } else sib = n.childNodes[dir < 0 ? off - 1 : off] ?? null;
    while (sib && sib.nodeType === 3 && !(sib as Text).length) sib = dir < 0 ? sib.previousSibling : sib.nextSibling;
    return sib instanceof HTMLElement && sib.dataset.token ? sib : null;
  };

  const addFiles = (list: FileList | File[]) => {
    const ok: { id: string; file: File }[] = [];
    let msg = "";
    for (const file of Array.from(list)) {
      if (file.size > maxFileSize) msg = `${file.name} is ${size(file.size)}. Attach files under ${size(maxFileSize)}.`;
      else ok.push({ id: `f${seq.current++}`, file });
    }
    setError(msg);
    if (ok.length) {
      setFiles((f) => [...f, ...ok]);
      setStatus(`Attached ${ok.map((f) => f.file.name).join(", ")}.`);
    }
  };

  const send = () => {
    if (running || disabled) return;
    const msg = read();
    if (!msg.text && !files.length) return;
    onSend({ ...msg, files: files.map((f) => f.file) });
    if (ed.current) ed.current.innerHTML = "";
    setFiles([]);
    setError("");
    setMenu(null);
    sync();
    ed.current?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (menu) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (items.length) setActive((act + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length);
        return;
      }
      if ((e.key === "Enter" || e.key === "Tab") && items.length) {
        e.preventDefault();
        return insert(items[act]);
      }
      if (e.key === "Escape") {
        e.preventDefault();
        dismissed.current = trig.current;
        return setMenu(null);
      }
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      return send();
    }
    if (e.key === "Escape" && running) {
      e.preventDefault();
      return onStop?.();
    }
    if (e.key === "Backspace" || e.key === "Delete") {
      const tok = nextToken(e.key === "Backspace" ? -1 : 1);
      if (!tok) return;
      e.preventDefault();
      const parent = tok.parentNode!;
      const at = Array.prototype.indexOf.call(parent.childNodes, tok);
      tok.remove();
      place(parent, at);
      sync();
      setStatus(`Removed ${tok.dataset.label}.`);
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    if (e.clipboardData.files.length) {
      e.preventDefault();
      return addFiles(e.clipboardData.files);
    }
    // Paste as plain text so no foreign markup lands in the field.
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain");
    if (!document.execCommand("insertText", false, text)) {
      const sel = getSelection();
      const r = sel?.rangeCount ? sel.getRangeAt(0) : null;
      if (!r) return;
      r.deleteContents();
      const node = document.createTextNode(text);
      r.insertNode(node);
      place(node, node.length);
    }
    sync();
  };

  const onDrop = (e: DragEvent<HTMLFormElement>) => {
    setDrag(false);
    if (!e.dataTransfer.files.length || disabled) return;
    e.preventDefault();
    addFiles(e.dataTransfer.files);
  };

  const canSend = !empty || files.length > 0;
  const listId = `${uid}-menu`;
  const optId = (i: number) => `${uid}-o-${i}`;
  const groupOf = (it: Item) => (it.kind === "/" ? "Commands" : GROUPS.find((g) => g.type === it.item.type)!.label);

  return (
    <div ref={root} className={cx("asta-pc relative w-full", className)}>
      <style href="asta-prompt-composer" precedence="asta">{KEYFRAMES}</style>
      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      {menu && (
        <div
          id={listId}
          role="listbox"
          aria-label={menu.kind === "@" ? "Mention" : "Commands"}
          onPointerDown={(e) => e.preventDefault()}
          className="absolute bottom-full z-50 mb-2 max-h-[280px] w-[320px] max-w-full overflow-y-auto origin-bottom-left overscroll-contain rounded-[12px] bg-paper p-1.5 shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_16px_40px_-12px_rgb(0_0_0/0.35),0_4px_10px_-6px_rgb(0_0_0/0.15)] [scrollbar-width:thin]"
          style={{ left: menu.x, animation: `asta-pc-menu .16s ${EASE}` }}
        >
          {items.length === 0 && <p className="px-2.5 py-5 text-center text-[12.5px] text-mute">Nothing matches “{menu.query}”</p>}
          {items.map((it, i) => {
            const group = groupOf(it);
            const head = i === 0 || group !== groupOf(items[i - 1]);
            const person = it.kind === "@" && it.item.type === "person";
            return (
              <div key={`${it.kind}${it.item.id}`} role="presentation">
                {head && (
                  <p role="presentation" className="px-2.5 pt-2 pb-1 text-[12px] text-mute">
                    {group}
                  </p>
                )}
                <div
                  id={optId(i)}
                  role="option"
                  aria-selected={i === act}
                  onPointerMove={() => i !== act && setActive(i)}
                  onClick={() => insert(it)}
                  className={cx("flex h-9 cursor-pointer select-none items-center gap-2.5 rounded-lg px-2 text-[13.5px] pointer-coarse:h-11", i === act ? "bg-[color-mix(in_srgb,var(--color-brand)_11%,transparent)] text-ink" : "text-ink-2")}
                >
                  {person ? (
                    <span aria-hidden className="flex shrink-0">
                      <Avatar name={it.item.label} size="xs" />
                    </span>
                  ) : (
                    <span aria-hidden className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-md", it.kind === "/" ? "bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]" : "bg-ink/6 text-ink-2")}>
                      <Icon d={GLYPH[it.kind === "/" ? "command" : it.item.type]} className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate font-medium">
                    {it.kind === "/" && "/"}
                    {it.item.label}
                  </span>
                  {it.item.hint && <span className="max-w-[45%] shrink-0 truncate text-[12px] text-mute">{it.item.hint}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        onDragOver={(e) => {
          if (!disabled && e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setDrag(true);
          }
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDrag(false)}
        onDrop={onDrop}
        className={cx(
          "relative flex flex-col rounded-[14px] bg-paper transition-shadow duration-200",
          "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_11%,transparent),0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-14px_rgb(0_0_0/0.22)]",
          !running && "focus-within:shadow-[0_0_0_1px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_16%,transparent),0_12px_32px_-14px_rgb(0_0_0/0.22)]",
          drag && "shadow-[inset_0_0_0_1.5px_var(--color-brand),0_0_0_4px_color-mix(in_srgb,var(--color-brand)_14%,transparent)]",
          disabled && "opacity-50",
        )}
      >
        {/* A band of light orbiting the border while the agent works: a rotating conic layer clipped to a 1.5px ring. */}
        <span aria-hidden className={cx("asta-pc-ring pointer-events-none absolute -inset-px overflow-hidden rounded-[15px] p-[1.5px] transition-opacity duration-500", running ? "opacity-100" : "opacity-0")}>
          <span
            className="asta-pc-spin absolute left-1/2 top-1/2 aspect-square w-[220%]"
            style={{
              background: "conic-gradient(from 0deg, transparent 0 52%, color-mix(in srgb, var(--color-brand) 25%, transparent) 70%, var(--color-brand) 92%, transparent 100%)",
              animation: `asta-pc-orbit 2.6s linear infinite ${running && onScreen ? "running" : "paused"}`,
              transform: "translate(-50%, -50%)",
            }}
          />
        </span>

        {files.length > 0 && (
          <ul aria-label="Attached files" className="flex flex-wrap gap-1.5 px-3 pt-3">
            {files.map(({ id, file }) => (
              <li key={id} className="flex h-9 max-w-full items-center gap-2 rounded-[9px] bg-ink/5 pl-1.5 pr-1 text-[12.5px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent)]" style={{ animation: `asta-pc-file .55s ${SPRING}` }}>
                <span aria-hidden className="grid h-6 w-6 shrink-0 place-items-center rounded-[5px] bg-[color-mix(in_srgb,var(--color-brand)_14%,transparent)] text-[color-mix(in_srgb,var(--color-brand)_80%,var(--color-ink))]">
                  <Icon d={GLYPH.file} className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 truncate font-medium text-ink sm:max-w-[180px]">{file.name}</span>
                <span className="shrink-0 tabular-nums text-mute">{size(file.size)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file.name}`}
                  onClick={() => {
                    setFiles((f) => f.filter((x) => x.id !== id));
                    setStatus(`Removed ${file.name}.`);
                    ed.current?.focus();
                  }}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-mute outline-none transition-colors hover:bg-ink/8 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50"
                >
                  <Icon d="M6 6l12 12M18 6 6 18" className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="relative px-4 pt-3.5">
          {empty && (
            <span aria-hidden className="pointer-events-none absolute left-4 top-3.5 truncate pr-4 text-[16px] leading-relaxed text-mute sm:text-[14.5px]">
              {placeholder}
            </span>
          )}
          <div
            ref={ed}
            role="textbox"
            aria-multiline="true"
            aria-label={label}
            aria-placeholder={placeholder}
            aria-disabled={disabled || undefined}
            aria-autocomplete="list"
            aria-controls={menu ? listId : undefined}
            aria-activedescendant={menu && items.length ? optId(act) : undefined}
            contentEditable={!disabled}
            suppressContentEditableWarning
            spellCheck
            enterKeyHint="send"
            onInput={() => {
              sync();
              detect();
            }}
            onKeyDown={onKey}
            onKeyUp={(e) => (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "Home" || e.key === "End") && detect()}
            onClick={detect}
            onBlur={() => setMenu(null)}
            onPaste={onPaste}
            className="asta-pc-field max-h-[200px] min-h-[52px] overflow-y-auto whitespace-pre-wrap break-words pb-2 text-[16px] leading-relaxed text-ink outline-none sm:text-[14.5px] [scrollbar-width:thin]"
          />
        </div>

        <div className="flex items-center gap-1 px-2 pb-2">
          <input
            ref={picker}
            type="file"
            multiple
            accept={accept}
            tabIndex={-1}
            className="sr-only"
            aria-hidden
            onChange={(e) => {
              if (e.target.files) addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={disabled}
            aria-label="Attach files"
            title="Attach files"
            onClick={() => picker.current?.click()}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-ink-2 outline-none pointer-coarse:h-11 pointer-coarse:w-11 transition-colors duration-150 hover:bg-ink/6 hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50 disabled:opacity-45"
          >
            <Icon d="M19 11.5l-7.4 7.4a4.5 4.5 0 0 1-6.4-6.4L13 4.7a3 3 0 0 1 4.2 4.2l-7.7 7.7a1.5 1.5 0 0 1-2.1-2.1l7-7" />
          </button>
          {model}
          <span className="ml-auto" />
          {/* One button: the arrow flies out and a stop square turns in while the agent works. */}
          <button
            type={running ? "button" : "submit"}
            onClick={(e) => {
              if (!running) return;
              e.preventDefault();
              onStop?.();
            }}
            disabled={!running && (!canSend || disabled)}
            aria-label={running ? "Stop the agent" : "Send message"}
            className="relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-[9px] bg-brand text-on-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.2)] outline-none transition-[opacity,transform] duration-150 active:scale-95 disabled:opacity-35 focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper pointer-coarse:h-11 pointer-coarse:w-11"
          >
            <span className={cx("col-start-1 row-start-1 flex transition-[opacity,transform] duration-200 ease-[cubic-bezier(.16,1,.3,1)]", running && "-translate-y-4 opacity-0")}>
              <Icon d="M12 20V5M6 11l6-6 6 6" className="h-[18px] w-[18px]" />
            </span>
            <span
              aria-hidden
              className={cx("col-start-1 row-start-1 h-3 w-3 rounded-[3px] bg-current", !running && "rotate-90 scale-50 opacity-0")}
              style={{ transition: running ? `transform .5s ${SPRING}, opacity .15s` : "transform .15s, opacity .1s" }}
            />
          </button>
        </div>
      </form>

      <p className={cx("mt-2 flex min-h-[18px] items-center gap-1.5 px-1 text-[12px]", error ? "font-medium text-ink" : "text-mute")} role={error ? "alert" : undefined}>
        {error ? (
          <>
            <Icon d="M10.3 4.6 3 17.5A2 2 0 0 0 4.7 20.5h14.6a2 2 0 0 0 1.7-3L13.7 4.6a2 2 0 0 0-3.4 0ZM12 9.5v4M12 17h.01" className="h-3.5 w-3.5" />
            {error}
          </>
        ) : running ? (
          "Astabyte is working. Press Esc or Stop to end the run."
        ) : (
          <span className="hidden sm:inline">Enter to send · Shift + Enter for a new line · @ to mention · / for commands</span>
        )}
      </p>
    </div>
  );
}

export default PromptComposer;
