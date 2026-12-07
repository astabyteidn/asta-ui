"use client";

import { useEffect, useId, useRef, useState, type DragEvent, type KeyboardEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `
@keyframes asta-lane-drop { from { opacity: .4; transform: scale(.97) } to { opacity: 1; transform: none } }
@media (prefers-reduced-motion: reduce) { .asta-lanes * { animation: none !important; transition: none !important } }
`;

export interface LaneColumn {
  id: string;
  title: string;
}

export interface Lane {
  id: string;
  /** Usually a person or a team. */
  name: string;
  initials?: string;
}

export interface LaneCard {
  id: string;
  /** Short key, e.g. "AST-12". */
  ref?: string;
  title: string;
  col: string;
  lane: string;
  /** One short tag, e.g. "Bug". */
  tag?: string;
}

export interface SwimlaneBoardProps {
  columns?: LaneColumn[];
  lanes?: Lane[];
  defaultCards?: LaneCard[];
  /** Called after every move with the full card list. */
  onChange?: (cards: LaneCard[]) => void;
  className?: string;
}

const COLS: LaneColumn[] = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress" },
  { id: "done", title: "Done" },
];
const LANES: Lane[] = [
  { id: "rani", name: "Rani Putri", initials: "RP" },
  { id: "dimas", name: "Dimas Arya", initials: "DA" },
];
const CARDS: LaneCard[] = [
  { id: "c1", ref: "AST-12", title: "Empty state for the files view", col: "todo", lane: "rani", tag: "Design" },
  { id: "c2", ref: "AST-15", title: "Keyboard shortcuts sheet", col: "doing", lane: "rani" },
  { id: "c3", ref: "AST-9", title: "Retry failed exports", col: "doing", lane: "dimas", tag: "Bug" },
  { id: "c4", ref: "AST-7", title: "Signed upload URLs", col: "done", lane: "dimas" },
];

/** Tracks whether a horizontal scroller has more content to the left or right, for the edge fades. */
function useEdgeFade<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => {
      const l = el.scrollLeft > 2;
      const r = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      setEdge((p) => (p.l === l && p.r === r ? p : { l, r }));
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      ro.disconnect();
    };
  }, []);
  return [ref, edge] as const;
}

/**
 * aui-209 · A board split into swimlanes, one row per person, so you see who holds what at each stage. Drag a
 * card to any cell, or focus it and use Shift + arrows: left and right change the stage, up and down hand it
 * to another lane. Lanes fold to a count, and every move is announced.
 */
export function SwimlaneBoard({ columns = COLS, lanes = LANES, defaultCards = CARDS, onChange, className }: SwimlaneBoardProps) {
  const uid = useId();
  const [cards, setCards] = useState(defaultCards);
  const [folded, setFolded] = useState<string[]>([]);
  const [over, setOver] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [moved, setMoved] = useState<string | null>(null);
  const [say, setSay] = useState("");
  const root = useRef<HTMLDivElement>(null);
  const refocus = useRef<string | null>(null);
  const [scroller, edge] = useEdgeFade<HTMLDivElement>();

  // A moved card remounts in its new cell. Put focus back on it.
  useEffect(() => {
    if (!refocus.current) return;
    root.current?.querySelector<HTMLElement>(`[data-card="${refocus.current}"]`)?.focus();
    refocus.current = null;
  }, [cards]);

  const colName = (id: string) => columns.find((c) => c.id === id)?.title ?? id;
  const laneName = (id: string) => lanes.find((l) => l.id === id)?.name ?? id;

  const move = (id: string, col: string, lane: string, keep = false) => {
    const card = cards.find((c) => c.id === id);
    if (!card || (card.col === col && card.lane === lane)) return;
    const next = [...cards.filter((c) => c.id !== id), { ...card, col, lane }];
    setCards(next);
    setMoved(id);
    if (keep) refocus.current = id;
    if (folded.includes(lane)) setFolded((f) => f.filter((x) => x !== lane));
    onChange?.(next);
    setSay(`${card.title} moved to ${colName(col)}, ${laneName(lane)}.`);
  };

  const onCardKey = (e: KeyboardEvent, card: LaneCard) => {
    if (!e.shiftKey) return;
    const ci = columns.findIndex((c) => c.id === card.col);
    const li = lanes.findIndex((l) => l.id === card.lane);
    let col = ci;
    let lane = li;
    if (e.key === "ArrowLeft") col = Math.max(0, ci - 1);
    else if (e.key === "ArrowRight") col = Math.min(columns.length - 1, ci + 1);
    else if (e.key === "ArrowUp") lane = Math.max(0, li - 1);
    else if (e.key === "ArrowDown") lane = Math.min(lanes.length - 1, li + 1);
    else return;
    e.preventDefault();
    move(card.id, columns[col].id, lanes[lane].id, true);
  };

  const cellProps = (col: string, lane: string) => {
    const key = `${lane}:${col}`;
    return {
      onDragOver: (e: DragEvent) => {
        if (!dragging) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        if (over !== key) setOver(key);
      },
      onDragLeave: (e: DragEvent) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setOver((o) => (o === key ? null : o));
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        const id = e.dataTransfer.getData("text/plain") || dragging;
        if (id) move(id, col, lane);
        setOver(null);
        setDragging(null);
      },
    };
  };

  const grid = { gridTemplateColumns: `repeat(${columns.length}, minmax(180px, 1fr))` };

  return (
    <div ref={root} className={cx("asta-lanes relative w-full overflow-hidden rounded-[14px] bg-paper", "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)]", className)}>
      <span aria-hidden className={cx("pointer-events-none absolute inset-y-0 left-0 z-[2] w-8 bg-gradient-to-r from-paper to-transparent transition-opacity duration-200", edge.l ? "opacity-100" : "opacity-0")} />
      <span aria-hidden className={cx("pointer-events-none absolute inset-y-0 right-0 z-[2] w-12 bg-gradient-to-l from-paper to-transparent transition-opacity duration-200", edge.r ? "opacity-100" : "opacity-0")} />
      <style href="asta-swimlanes" precedence="asta">
        {CSS}
      </style>
      <p id={`${uid}-help`} className="sr-only">
        Focus a card and press Shift with the arrow keys to move it. Left and right change the stage, up and down change the lane.
      </p>
      {/* Wide boards scroll inside the card, never the page. */}
      <div ref={scroller} className="overflow-x-auto overscroll-x-contain">
        <div className="min-w-max p-4 sm:p-5">
          <div className="grid gap-2 px-1 pb-3" style={grid}>
            {columns.map((c, i) => (
              <p key={c.id} className="flex items-center gap-2 text-[12.5px] font-medium tracking-[-0.005em] text-ink">
                <span aria-hidden className={cx("h-1.5 w-1.5 rounded-full", i === columns.length - 1 ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_24%,transparent)]")} />
                {c.title}
                <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11px] font-medium leading-none tabular-nums text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{cards.filter((k) => k.col === c.id).length}</span>
              </p>
            ))}
          </div>

          {lanes.map((l) => {
            const mine = cards.filter((k) => k.lane === l.id);
            const isFolded = folded.includes(l.id);
            return (
              <section key={l.id} aria-label={`${l.name}'s lane`} className="border-t border-line py-3">
                <button
                  type="button"
                  aria-expanded={!isFolded}
                  onClick={() => setFolded((f) => (isFolded ? f.filter((x) => x !== l.id) : [...f, l.id]))}
                  className="sticky left-4 z-[3] mb-2 flex h-8 items-center gap-2 rounded-[7px] bg-paper px-1.5 text-[13px] font-medium tracking-[-0.005em] text-ink outline-none transition-[background-color] duration-150 hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50 sm:left-5"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-mute transition-transform duration-200 motion-reduce:transition-none" style={{ transform: isFolded ? "rotate(-90deg)" : "none" }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                  <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-paper-2 text-[10px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                    {l.initials ?? l.name.charAt(0)}
                  </span>
                  {l.name}
                  <span className="text-[12px] font-normal tabular-nums text-mute">
                    {mine.length} {mine.length === 1 ? "card" : "cards"}
                  </span>
                </button>

                {!isFolded && (
                  <div className="grid gap-2" style={grid}>
                    {columns.map((c) => {
                      const here = mine.filter((k) => k.col === c.id);
                      const key = `${l.id}:${c.id}`;
                      return (
                        <div
                          key={c.id}
                          {...cellProps(c.id, l.id)}
                          aria-label={`${c.title}, ${l.name}`}
                          role="group"
                          className={cx(
                            "flex min-h-[72px] flex-col gap-1.5 rounded-[10px] p-1.5 transition-[background-color,box-shadow] duration-150",
                            over === key ? "bg-[color-mix(in_srgb,var(--color-brand)_8%,var(--color-paper))] shadow-[inset_0_0_0_1.5px_var(--color-brand)]" : "bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]",
                          )}
                        >
                          {here.map((k) => (
                            <div
                              key={k.id}
                              data-card={k.id}
                              tabIndex={0}
                              draggable
                              aria-describedby={`${uid}-help`}
                              aria-roledescription="Movable card"
                              onDragStart={(e) => {
                                e.dataTransfer.setData("text/plain", k.id);
                                e.dataTransfer.effectAllowed = "move";
                                setDragging(k.id);
                              }}
                              onDragEnd={() => {
                                setDragging(null);
                                setOver(null);
                              }}
                              onKeyDown={(e) => onCardKey(e, k)}
                              className={cx(
                                "cursor-grab select-none rounded-[8px] bg-paper p-3 outline-none transition-[opacity,transform,box-shadow] duration-150 hover:-translate-y-px active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-brand/50 motion-reduce:hover:translate-y-0",
                                "shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent)] hover:shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_16%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_8px_16px_-8px_color-mix(in_srgb,var(--color-ink)_22%,transparent)]",
                                dragging === k.id && "opacity-40",
                                moved === k.id && "animate-[asta-lane-drop_.3s_cubic-bezier(.16,1,.3,1)]",
                              )}
                            >
                              <span className="flex items-center justify-between gap-2">
                                {k.ref && <span className="font-mono text-[11px] text-mute">{k.ref}</span>}
                                {k.tag && <span className="rounded-[6px] bg-paper-2 px-1.5 py-0.5 text-[11px] font-medium leading-none text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">{k.tag}</span>}
                              </span>
                              <span className="mt-1.5 block text-pretty text-[13px] font-medium leading-snug tracking-[-0.005em] text-ink">{k.title}</span>
                            </div>
                          ))}
                          {here.length === 0 && <span className={cx("m-auto text-[11.5px]", dragging ? "font-medium text-brand" : "text-mute")}>{dragging ? "Drop here" : "Nothing here"}</span>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {say}
      </p>
    </div>
  );
}

export default SwimlaneBoard;
