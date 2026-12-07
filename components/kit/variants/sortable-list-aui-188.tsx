"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const EASE = "cubic-bezier(.16,1,.3,1)";

export interface SortableTileGridProps<T extends { id: string }> {
  items: T[];
  onReorder: (items: T[]) => void;
  /** Draws the inside of a tile. It fills a square. */
  renderTile: (item: T, state: { index: number; cover: boolean; dragging: boolean }) => ReactNode;
  /** Accessible name of the grid. */
  label: string;
  /** Text used in labels and announcements. Defaults to the id. */
  getLabel?: (item: T) => string;
  /** Shows a remove button on each tile. */
  onRemove?: (item: T) => void;
  /** Tag on the first tile. Pass `false` to hide it. Default "Cover". */
  coverLabel?: string | false;
  /** A last cell after the tiles, e.g. an upload button. It never moves. */
  trailing?: ReactNode;
  /** Grid columns as classes. Default "grid-cols-3 sm:grid-cols-4". */
  columnsClassName?: string;
  className?: string;
}

interface Drag {
  id: string;
  from: number;
  to: number;
  sx: number;
  sy: number;
  dx: number;
  dy: number;
  live: boolean;
  slots: DOMRect[];
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = list.slice();
  const [it] = next.splice(from, 1);
  next.splice(to, 0, it);
  return next;
};

/**
 * Photos you put in order on a grid, like a product gallery: the first tile is the cover. Drag a tile with the
 * mouse, or by its grip on touch, and the others slide aside. With the keyboard, Space picks a tile up, the
 * arrows move it in all four directions and Space drops it (Escape puts it back).
 */
export function SortableTileGrid<T extends { id: string }>({
  items,
  onReorder,
  renderTile,
  label,
  getLabel = (it) => it.id,
  onRemove,
  coverLabel = "Cover",
  trailing,
  columnsClassName = "grid-cols-3 sm:grid-cols-4",
  className,
}: SortableTileGridProps<T>) {
  const uid = useId();
  const cells = useRef(new Map<string, HTMLLIElement>());
  const tiles = useRef(new Map<string, HTMLDivElement>());
  const flip = useRef<Map<string, DOMRect> | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [grab, setGrab] = useState<{ id: string; start: T[]; cols: number } | null>(null);
  const [say, setSay] = useState("");
  const blurTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(blurTimer.current), []);

  // After a drop or a key move, glide every tile from where it was drawn to its new cell.
  useLayoutEffect(() => {
    const m = flip.current;
    flip.current = null;
    if (!m || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cells.current.forEach((el, id) => {
      const old = m.get(id);
      if (!old) return;
      const now = el.getBoundingClientRect();
      const dx = old.left - now.left;
      const dy = old.top - now.top;
      if (Math.abs(dx) + Math.abs(dy) > 0.5) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 340, easing: EASE });
    });
  }, [items]);

  useEffect(() => {
    if (grab) tiles.current.get(grab.id)?.focus({ preventScroll: true });
  }, [items, grab]);

  const snapshot = () => {
    const m = new Map<string, DOMRect>();
    cells.current.forEach((el, id) => m.set(id, el.getBoundingClientRect()));
    flip.current = m;
  };
  const name = (id: string) => {
    const it = items.find((x) => x.id === id);
    return it ? getLabel(it) : id;
  };

  // ---- Pointer ----
  const onDown = (e: PointerEvent<HTMLDivElement>, id: string, index: number) => {
    if (e.button !== 0 || grab) return;
    // On touch only the grip drags, so the page still scrolls over the grid.
    if (e.pointerType === "touch" && !(e.target as HTMLElement).closest("[data-grip]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const slots = items.map((it) => cells.current.get(it.id)!.getBoundingClientRect());
    setDrag({ id, from: index, to: index, sx: e.clientX, sy: e.clientY, dx: 0, dy: 0, live: false, slots });
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    const live = drag.live || Math.hypot(dx, dy) > 4;
    if (!live) return;
    const home = drag.slots[drag.from];
    const cx0 = home.left + home.width / 2 + dx;
    const cy0 = home.top + home.height / 2 + dy;
    let to = drag.to;
    let best = Infinity;
    drag.slots.forEach((r, i) => {
      const d = Math.hypot(r.left + r.width / 2 - cx0, r.top + r.height / 2 - cy0);
      if (d < best) {
        best = d;
        to = i;
      }
    });
    setDrag({ ...drag, dx, dy, live, to });
  };

  const onUp = () => {
    if (!drag) return;
    const d = drag;
    setDrag(null);
    if (!d.live) return;
    if (d.to === d.from) {
      // Dropped where it started: float back home.
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        cells.current.get(d.id)?.animate([{ transform: `translate(${d.dx}px, ${d.dy}px) scale(1.04)` }, { transform: "none" }], { duration: 300, easing: EASE });
      return;
    }
    snapshot();
    onReorder(move(items, d.from, d.to));
    setSay(`${name(d.id)} dropped at position ${d.to + 1} of ${items.length}${d.to === 0 && coverLabel ? `, now the ${coverLabel.toLowerCase()}` : ""}.`);
  };

  // ---- Keyboard ----
  const onKey = (e: KeyboardEvent<HTMLDivElement>, id: string, index: number) => {
    if (e.target !== e.currentTarget) return;
    if (!grab) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        const tops = items.map((it) => cells.current.get(it.id)!.offsetTop);
        const cols = Math.max(1, tops.filter((t) => t === tops[0]).length);
        setGrab({ id, start: items, cols });
        setSay(`${name(id)} picked up, position ${index + 1} of ${items.length}. Use the arrows to move it, Space to drop, Escape to cancel.`);
      } else if ((e.key === "Delete" || e.key === "Backspace") && onRemove) {
        e.preventDefault();
        onRemove(items[index]);
      }
      return;
    }
    let to = index;
    if (e.key === "ArrowLeft") to = index - 1;
    else if (e.key === "ArrowRight") to = index + 1;
    else if (e.key === "ArrowUp") to = index - grab.cols;
    else if (e.key === "ArrowDown") to = index + grab.cols;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = items.length - 1;
    else if (e.key === " " || e.key === "Enter" || e.key === "Tab") {
      if (e.key !== "Tab") e.preventDefault();
      setGrab(null);
      setSay(`${name(id)} dropped at position ${index + 1} of ${items.length}.`);
      return;
    } else if (e.key === "Escape") {
      e.preventDefault();
      snapshot();
      onReorder(grab.start);
      setGrab(null);
      setSay(`Move cancelled. ${name(id)} is back at position ${grab.start.findIndex((x) => x.id === id) + 1}.`);
      return;
    } else return;
    e.preventDefault();
    to = Math.max(0, Math.min(items.length - 1, to));
    if (to === index) return;
    snapshot();
    onReorder(move(items, index, to));
    setSay(`Position ${to + 1} of ${items.length}${to === 0 && coverLabel ? `, ${coverLabel.toLowerCase()}` : ""}.`);
  };

  // While dragging, each tile is shifted to the cell it will end up in, without touching the order yet.
  const view = drag?.live ? move(items, drag.from, drag.to) : items;
  const shift = (id: string, i: number) => {
    if (!drag?.live) return undefined;
    const v = view.findIndex((x) => x.id === id);
    if (id === drag.id) return `translate(${drag.dx}px, ${drag.dy}px) scale(1.04)`;
    const a = drag.slots[i];
    const b = drag.slots[v];
    return `translate(${b.left - a.left}px, ${b.top - a.top}px)`;
  };

  return (
    <div className={cx("w-full", className)}>
      <p id={`${uid}-help`} className="sr-only">
        Press Space to pick a photo up, the arrows to move it and Space to drop it.{onRemove ? " Press Delete to remove it." : ""}
      </p>
      <ul aria-label={label} className={cx("grid gap-2.5", columnsClassName)}>
        {items.map((it, i) => {
          const dragging = drag?.live && drag.id === it.id;
          const lifted = grab?.id === it.id;
          const shown = view.findIndex((x) => x.id === it.id);
          const cover = shown === 0 && coverLabel !== false;
          const nm = getLabel(it);
          return (
            <li
              key={it.id}
              ref={(el) => {
                if (el) cells.current.set(it.id, el);
                else cells.current.delete(it.id);
              }}
              className={cx("group/cell relative aspect-square", dragging ? "z-20" : "z-0", drag?.live && !dragging && "transition-transform duration-300")}
              style={{ transform: shift(it.id, i), transitionTimingFunction: EASE }}
            >
              <div
                ref={(el) => {
                  if (el) tiles.current.set(it.id, el);
                  else tiles.current.delete(it.id);
                }}
                tabIndex={0}
                role="button"
                aria-roledescription="sortable photo"
                aria-label={`${nm}, position ${i + 1} of ${items.length}${cover ? `, ${coverLabel}` : ""}`}
                aria-pressed={lifted}
                aria-describedby={`${uid}-help`}
                onPointerDown={(e) => onDown(e, it.id, i)}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onKeyDown={(e) => onKey(e, it.id, i)}
                onBlur={() => {
                  if (!lifted) return;
                  // Reordering moves the focused node and blurs it for a moment. Only a real blur drops the tile.
                  clearTimeout(blurTimer.current);
                  blurTimer.current = setTimeout(() => {
                    if (document.activeElement !== tiles.current.get(it.id)) setGrab(null);
                  }, 0);
                }}
                className={cx(
                  "group/tile relative h-full w-full cursor-grab select-none overflow-hidden rounded-[10px] bg-paper-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] outline-none [-webkit-touch-callout:none] focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
                  "transition-[box-shadow,transform] duration-200",
                  dragging && "cursor-grabbing shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_20px_40px_-16px_color-mix(in_srgb,var(--color-ink)_40%,transparent)]",
                  lifted && "-translate-y-1 shadow-[0_0_0_2px_var(--color-brand),0_16px_32px_-14px_color-mix(in_srgb,var(--color-ink)_36%,transparent)]",
                )}
              >
                {renderTile(it, { index: shown, cover, dragging: !!dragging || lifted })}
                {cover && (
                  <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-[6px] bg-paper px-1.5 py-0.5 text-[11px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]">
                    <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-brand" />
                    {coverLabel}
                  </span>
                )}
                <span
                  data-grip
                  aria-hidden
                  className="absolute right-2 bottom-2 grid h-7 w-7 touch-none place-items-center rounded-[7px] bg-paper text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent),inset_0_1px_0_var(--color-highlight)] transition-opacity duration-150 sm:opacity-0 sm:group-hover/tile:opacity-100 sm:group-focus-visible/tile:opacity-100"
                >
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                    {[4, 8, 12].flatMap((y) => [6, 10].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.15" />))}
                  </svg>
                </span>
              </div>
              {onRemove && !drag?.live && (
                <button
                  type="button"
                  aria-label={`Remove ${nm}`}
                  onClick={() => onRemove(it)}
                  className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-[7px] bg-paper text-ink-2 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_10%,transparent),inset_0_1px_0_var(--color-highlight)] outline-none transition-[opacity,color,transform] duration-150 hover:text-ink active:scale-[0.94] focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand/50 sm:opacity-0 sm:group-hover/cell:opacity-100"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="m5 5 14 14" />
                    <path d="M19 5 5 19" />
                  </svg>
                </button>
              )}
            </li>
          );
        })}
        {trailing && <li className="aspect-square">{trailing}</li>}
      </ul>
      <p aria-live="assertive" className="sr-only">
        {say}
      </p>
    </div>
  );
}

export default SortableTileGrid;
