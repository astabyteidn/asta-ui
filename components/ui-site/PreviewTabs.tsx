"use client";

import { useState, type ReactNode } from "react";
import Icon from "@/components/icons/Icon";
import { MotionToggle } from "./MotionPause";

/** A small segmented control for the canvas toolbar: a sliding slab, arrow keys move between options. */
function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  role = "radiogroup",
  onPeek,
}: {
  value: T;
  options: { id: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
  label: string;
  role?: "radiogroup" | "tablist";
  onPeek?: (v: T) => void;
}) {
  const i = Math.max(0, options.findIndex((o) => o.id === value));
  const item = role === "tablist" ? "tab" : "radio";
  return (
    <div role={role} aria-label={label} className="relative grid auto-cols-fr grid-flow-col rounded-[8px] bg-paper-2 p-0.5">
      <span
        aria-hidden
        className="absolute inset-y-0.5 left-0.5 rounded-[6px] bg-paper shadow-[0_1px_2px_rgb(0_0_0/0.08),inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] transition-transform duration-300 ease-expo motion-reduce:transition-none"
        style={{ width: `calc((100% - 4px) / ${options.length})`, transform: `translateX(${i * 100}%)` }}
      />
      {options.map((o, j) => (
        <button
          key={o.id}
          type="button"
          role={item}
          {...(item === "tab" ? { "aria-selected": value === o.id } : { "aria-checked": value === o.id })}
          aria-label={o.title}
          title={o.title}
          tabIndex={value === o.id ? 0 : -1}
          onClick={() => onChange(o.id)}
          onPointerEnter={() => onPeek?.(o.id)}
          onFocus={() => onPeek?.(o.id)}
          onKeyDown={(e) => {
            if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
            e.preventDefault();
            const n = options[(j + (e.key === "ArrowRight" ? 1 : options.length - 1)) % options.length];
            onChange(n.id);
            (e.currentTarget.parentElement?.querySelectorAll("button")[options.indexOf(n)] as HTMLElement | undefined)?.focus();
          }}
          className={`relative flex h-7 items-center justify-center gap-1.5 whitespace-nowrap rounded-[6px] px-2.5 text-[13px] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-accent/40 ${value === o.id ? "text-ink" : "text-mute hover:text-ink"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/**
 * The component canvas. One toolbar on top (Preview / Code, the caller's tools, phone width, pause, replay) and a stage
 * under it. Preview and code share the stage, so switching never changes the page height: the code lies over the
 * stage and scrolls inside it. The code mounts on first use (hover, focus or click), so pages with many variants
 * don't carry every highlighted file in the DOM.
 */
export default function PreviewTabs({
  preview,
  code,
  tone = "dark",
  title,
  tools,
}: {
  preview: ReactNode;
  code: ReactNode;
  tone?: "light" | "dark";
  /** Left of the toolbar, before the tabs: a variant's id and name. */
  title?: ReactNode;
  /** Right of the toolbar, before the view controls: the primitive switch, a copy button. */
  tools?: ReactNode;
}) {
  const [tab, setTabState] = useState<"preview" | "code">("preview");
  const [seen, setSeen] = useState(false);
  const setTab = (t: "preview" | "code") => {
    if (t === "code") setSeen(true);
    setTabState(t);
  };
  const [width, setWidth] = useState<"full" | "phone">("full");
  const [key, setKey] = useState(0);
  const [out, setOut] = useState(false);
  const light = tone === "light";

  // Replay: a quick fade out, remount, and the live crossfade brings it back.
  function replay() {
    if (out) return;
    setOut(true);
    setTimeout(() => {
      setKey((k) => k + 1);
      setOut(false);
    }, 140);
  }

  return (
    <div
      className={`relative -mx-[var(--gutter)] overflow-hidden sm:mx-0 sm:rounded-[14px] ${
        light ? "bg-paper shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_1px_2px_rgb(0_0_0/0.04)]" : "ui-dark bg-paper-2"
      }`}
    >
      <div className="flex min-h-11 flex-wrap items-center gap-2 border-b border-line px-2 py-1.5">
        {title && <div className="mr-1 flex min-w-0 items-center gap-2 pl-1">{title}</div>}
        <Segmented
          role="tablist"
          label="View"
          value={tab}
          onChange={setTab}
          onPeek={(v) => v === "code" && setSeen(true)}
          options={[
            { id: "preview", label: "Preview" },
            { id: "code", label: "Code" },
          ]}
        />
        <div className="ml-auto flex items-center gap-1.5">
          {tools}
          {light && (
            <span className="hidden sm:block">
              <Segmented
                label="Preview width"
                value={width}
                onChange={setWidth}
                options={[
                  { id: "full", title: "Full width", label: <Icon name="monitor" className="h-3.5 w-3.5" /> },
                  { id: "phone", title: "Phone width", label: <Icon name="smartphone" className="h-3.5 w-3.5" /> },
                ]}
              />
            </span>
          )}
          <MotionToggle />
          <button type="button" onClick={replay} className="btn btn-quiet btn-sm btn-icon group" aria-label="Replay" title="Replay">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-500 ease-expo group-hover:-rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M13 8a5 5 0 1 1-1.6-3.7" />
              <path d="M13 2.5V5h-2.5" />
            </svg>
          </button>
        </div>
      </div>
      <div className="relative">
        <div
          className={`ui-fade-panel ${light ? "bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-ink)_9%,transparent)_1px,transparent_1.2px)] [background-size:18px_18px]" : ""}`}
          data-on={tab === "preview"}
          inert={tab !== "preview"}
        >
          <div className={`mx-auto ${width === "phone" && light ? "max-w-[390px] bg-paper shadow-[0_0_0_1px_var(--color-line)]" : ""}`}>
            <div
              key={key}
              data-out={out}
              className={`ui-replay relative w-full overflow-hidden ${light ? "min-h-[360px]" : "h-[min(58svh,480px)] min-h-[340px]"}`}
            >
              {preview}
            </div>
          </div>
        </div>
        <div className="ui-fade-panel absolute inset-0" data-on={tab === "code"} inert={tab !== "code"}>
          {seen && code}
        </div>
      </div>
    </div>
  );
}
