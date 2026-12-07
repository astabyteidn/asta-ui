"use client";

import { useEffect, useId, useRef, useState, type DragEvent } from "react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const CSS = `@keyframes aui154-tile { from { opacity: 0; transform: scale(.94) } }
@keyframes aui154-msg { from { opacity: 0; transform: translateY(-3px) } }
@media (prefers-reduced-motion: reduce) { .aui154 * { animation: none !important; transition-duration: 0s !important } }`;

export interface GridImage {
  id: string;
  src: string;
  /** Used for labels, e.g. the file name. */
  name: string;
  /** 0–1 while uploading. */
  progress?: number;
  status?: "uploading" | "done" | "error";
}

export interface ImageGridUploadProps {
  /** Photos already on the listing. The first is the cover. */
  defaultImages?: GridImage[];
  /** Upload one image and report progress (0–1). Throw to fail it. */
  onUpload?: (file: File, setProgress: (p: number) => void) => Promise<void>;
  /** Called with the photos in order whenever the order or set changes. */
  onChange?: (images: GridImage[]) => void;
  /** Most photos allowed. Default 8. */
  max?: number;
  /** Largest file in bytes. Default 8 MB. */
  maxSize?: number;
  label?: string;
  className?: string;
}

let seq = 0;

/**
 * aui-154 · Photos for a product listing. Drop several at once, see them as square tiles while they upload,
 * make any one the cover and move tiles with buttons that work from the keyboard.
 */
export function ImageGridUpload({ defaultImages = [], onUpload, onChange, max = 8, maxSize = 8 * 1024 * 1024, label = "Photos", className }: ImageGridUploadProps) {
  const uid = useId();
  const picker = useRef<HTMLInputElement>(null);
  const urls = useRef(new Set<string>());
  const [images, setImages] = useState(defaultImages);
  const [over, setOver] = useState(false);
  const [notice, setNotice] = useState("");
  const [said, setSaid] = useState("");

  useEffect(() => {
    const set = urls.current;
    return () => set.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const commit = (next: GridImage[], message?: string) => {
    setImages(next);
    onChange?.(next);
    if (message) setSaid(message);
  };

  const patch = (id: string, p: Partial<GridImage>) => setImages((list) => list.map((im) => (im.id === id ? { ...im, ...p } : im)));

  const add = (files: File[]) => {
    const room = max - images.length;
    const ok: GridImage[] = [];
    const picked: File[] = [];
    let skip = "";
    for (const f of files) {
      if (!f.type.startsWith("image/")) {
        skip = `${f.name} isn't an image.`;
        continue;
      }
      if (f.size > maxSize) {
        skip = `${f.name} is over ${Math.round(maxSize / 1024 / 1024)} MB.`;
        continue;
      }
      if (ok.length >= room) {
        skip = `A listing holds ${max} photos. Remove one to add more.`;
        break;
      }
      const src = URL.createObjectURL(f);
      urls.current.add(src);
      ok.push({ id: `img${++seq}`, src, name: f.name, progress: 0, status: onUpload ? "uploading" : "done" });
      picked.push(f);
    }
    setNotice(skip);
    if (!ok.length) return;
    commit([...images, ...ok], `${ok.length} ${ok.length === 1 ? "photo" : "photos"} added`);
    ok.forEach(async (im, i) => {
      if (!onUpload) return;
      try {
        await onUpload(picked[i]!, (p) => patch(im.id, { progress: Math.min(1, p) }));
        patch(im.id, { status: "done", progress: 1 });
      } catch {
        patch(im.id, { status: "error" });
      }
    });
  };

  const remove = (im: GridImage) => {
    if (urls.current.has(im.src)) {
      URL.revokeObjectURL(im.src);
      urls.current.delete(im.src);
    }
    commit(
      images.filter((x) => x.id !== im.id),
      `${im.name} removed`,
    );
    setNotice("");
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it!);
    commit(next, to === 0 ? `${it!.name} is now the cover` : `${it!.name} moved to position ${to + 1} of ${next.length}`);
  };

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    add(Array.from(e.dataTransfer.files));
  };

  const iconBtn =
    "grid h-7 w-7 place-items-center rounded-[7px] bg-paper text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_14%,transparent),0_4px_10px_-4px_rgb(0_0_0/0.25),inset_0_1px_0_var(--color-highlight)] outline-none transition-[transform,opacity,background-color] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_3%,var(--color-paper))] active:scale-[0.94] focus-visible:ring-2 focus-visible:ring-brand disabled:pointer-events-none disabled:opacity-0";

  return (
    <div className={cx("aui154 w-full", className)}>
      <style href="asta-aui154" precedence="asta">{CSS}</style>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p id={`${uid}-l`} className="text-[13.5px] font-medium tracking-[-0.01em] text-ink">
          {label}
        </p>
        <p className="flex items-center gap-2 text-[12px] tabular-nums text-mute">
          <span aria-hidden className="flex gap-0.5">
            {Array.from({ length: max }, (_, i) => (
              <span key={i} className={cx("h-1 w-2.5 rounded-full transition-[background-color] duration-200", i < images.length ? "bg-brand" : "bg-[color-mix(in_srgb,var(--color-ink)_12%,transparent)]")} />
            ))}
          </span>
          {images.length} of {max}
        </p>
      </div>

      <ul aria-labelledby={`${uid}-l`} className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
        {images.map((im, i) => {
          const up = im.status === "uploading";
          const err = im.status === "error";
          return (
            <li
              key={im.id}
              className={cx("group/tile relative aspect-square overflow-hidden rounded-[10px] bg-paper-2 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_6%,transparent)] after:pointer-events-none after:absolute after:inset-0 after:rounded-[10px] after:shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]", i === 0 && "col-span-2 row-span-2", err && "ring-2 ring-ink")}
              style={{ animation: "aui154-tile .35s cubic-bezier(.16,1,.3,1) both" }}
            >
              <img src={im.src} alt={im.name} width={320} height={320} loading="lazy" decoding="async" className={cx("h-full w-full object-cover transition-opacity duration-300", (up || err) && "opacity-55")} />
              {i === 0 && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-[6px] bg-paper px-1.5 py-0.5 text-[11.5px] font-medium text-ink shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_14%,transparent)]">
                  <svg viewBox="0 0 16 16" className="h-3 w-3 text-brand" fill="currentColor" aria-hidden>
                    <path d="M8 1.8 9.9 5.6l4.2.6-3 2.9.7 4.2L8 11.3l-3.8 2 .7-4.2-3-2.9 4.2-.6z" />
                  </svg>
                  Cover
                </span>}
              {up && (
                <span className="absolute inset-x-2.5 bottom-2.5 h-1 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-paper)_75%,transparent)] shadow-[0_1px_2px_rgb(0_0_0/0.2)]" role="progressbar" aria-label={`Uploading ${im.name}`} aria-valuenow={Math.round((im.progress ?? 0) * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <span className="block h-full origin-left bg-brand transition-[transform] duration-300 ease-[cubic-bezier(.16,1,.3,1)]" style={{ transform: `scaleX(${im.progress ?? 0})` }} />
                </span>
              )}
              {err && <span className="absolute inset-x-2 bottom-2 rounded-[7px] bg-paper px-1.5 py-1 text-center text-[11.5px] font-medium text-ink shadow-[0_1px_2px_rgb(0_0_0/0.18)]">! Upload failed</span>}
              {/* Tools show on hover or focus, and always on touch screens. */}
              <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition-opacity duration-150 group-hover/tile:opacity-100 group-focus-within/tile:opacity-100 [@media(hover:none)]:opacity-100">
                <button type="button" className={iconBtn} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${im.name} earlier`}>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m15 6-6 6 6 6" />
                  </svg>
                </button>
                <button type="button" className={iconBtn} disabled={i === images.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${im.name} later`}>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
                <button type="button" className={iconBtn} onClick={() => remove(im)} aria-label={`Remove ${im.name}`}>
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="m5 5 14 14" />
                    <path d="M19 5 5 19" />
                  </svg>
                </button>
              </div>
              {i > 0 && !up && (
                <button
                  type="button"
                  onClick={() => move(i, 0)}
                  className="absolute inset-x-1.5 bottom-1.5 h-7 rounded-[7px] bg-paper text-[11.5px] font-medium text-ink opacity-0 shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_14%,transparent),inset_0_1px_0_var(--color-highlight)] outline-none transition-opacity duration-150 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-brand group-hover/tile:opacity-100 [@media(hover:none)]:hidden"
                >
                  Make cover
                </button>
              )}
            </li>
          );
        })}

        {images.length < max && (
          <li className={cx(images.length === 0 && "col-span-3 sm:col-span-4")}>
            <button
              type="button"
              onClick={() => picker.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={drop}
              aria-describedby={`${uid}-h`}
              className={cx(
                "flex w-full flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed text-center outline-none transition-[background-color,border-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-brand/50",
                images.length === 0 ? "min-h-[180px] px-6" : "aspect-square px-2",
                over ? "border-brand bg-[color-mix(in_srgb,var(--color-brand)_7%,transparent)] text-brand" : "border-[color-mix(in_srgb,var(--color-ink)_20%,transparent)] bg-paper-2/50 text-ink-2 hover:border-[color-mix(in_srgb,var(--color-ink)_36%,transparent)] hover:bg-paper-2 hover:text-ink",
              )}
            >
              <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-paper shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--color-ink)_12%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_8%,transparent),inset_0_1px_0_var(--color-highlight)]">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 4v16" />
                  <path d="M4 12h16" />
                </svg>
              </span>
              <span className="text-[12.5px] font-medium">{over ? "Drop to add" : images.length === 0 ? "Add product photos" : "Add photos"}</span>
              {images.length === 0 && <span className="text-[12px] text-mute">Drop images here or pick files. The first one is the cover.</span>}
            </button>
          </li>
        )}
      </ul>

      <p id={`${uid}-h`} className="mt-3 min-h-[18px] text-[12px] text-mute">
        {notice ? (
          <span className="font-medium text-ink" style={{ animation: "aui154-msg .3s cubic-bezier(.16,1,.3,1) both" }}>
            ! {notice}
          </span>
        ) : (
          `JPG, PNG or WebP up to ${Math.round(maxSize / 1024 / 1024)} MB. Square photos look best.`
        )}
      </p>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        tabIndex={-1}
        aria-hidden
        className="sr-only"
        onChange={(e) => {
          add(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
    </div>
  );
}

export default ImageGridUpload;
