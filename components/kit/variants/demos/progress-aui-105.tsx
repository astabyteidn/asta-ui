"use client";

import { useEffect, useRef, useState } from "react";
import { UploadQueueProgress, type UploadItem } from "@/components/kit/variants/progress-aui-105";

const START: UploadItem[] = [
  { id: "a", name: "astabyte-brand-kit.zip", size: 48_200_000, progress: 100, status: "done" },
  { id: "b", name: "launch-video-final.mp4", size: 182_400_000, progress: 18, status: "uploading" },
  { id: "c", name: "pricing-hero@2x.webp", size: 2_100_000, progress: 0, status: "queued" },
  { id: "d", name: "q4-board-report.pdf", size: 6_800_000, progress: 0, status: "queued" },
];

export default function Demo() {
  const [files, setFiles] = useState(START);
  const root = useRef<HTMLDivElement>(null);

  // Fake network: one tick moves the uploading files on and starts the next queued one.
  // It stops while the demo is offscreen or the tab is hidden.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let id = 0;
    let visible = true;
    const step = () =>
      setFiles((list) => {
        let next = list.map((f) => {
          if (f.status !== "uploading") return f;
          const p = Math.min(100, f.progress + Math.max(2, 900_000_000 / f.size / 12));
          // The image fails once. A retry clears `error` to "", so it goes through the second time.
          if (f.id === "c" && p > 58 && f.error === undefined) {
            return { ...f, progress: 58, status: "error" as const, error: "The connection dropped" };
          }
          return p >= 100 ? { ...f, progress: 100, status: "done" as const } : { ...f, progress: p };
        });
        if (next.filter((f) => f.status === "uploading").length < 2) {
          const q = next.find((f) => f.status === "queued");
          if (q) next = next.map((f) => (f === q ? { ...f, status: "uploading" as const } : f));
        }
        return next;
      });
    const sync = () => {
      const run = visible && !document.hidden;
      if (run && !id) id = window.setInterval(step, 450);
      if (!run && id) {
        window.clearInterval(id);
        id = 0;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      window.clearInterval(id);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const set = (id: string, patch: Partial<UploadItem>) => setFiles((l) => l.map((f) => (f.id === id ? { ...f, ...patch } : f)));
  const allDone = files.length > 0 && files.every((f) => f.status === "done");

  return (
    <div ref={root} className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[420px]">
        <UploadQueueProgress
          title="Uploading to Brand assets"
          files={files}
          onPause={(id) => set(id, { status: "paused" })}
          onResume={(id) => set(id, { status: "uploading" })}
          onRetry={(id) => set(id, { status: "uploading", error: "" })}
          onCancel={(id) => setFiles((l) => l.filter((f) => f.id !== id))}
          onClearDone={() => setFiles((l) => l.filter((f) => f.status !== "done"))}
        />
        <div className="mt-3 flex min-h-8 items-center justify-between gap-3 px-1">
          <p className="text-[12.5px] text-mute">Files keep uploading while you browse the workspace.</p>
          {(allDone || files.length === 0) && (
            <button
              type="button"
              onClick={() => setFiles(START)}
              className="h-8 shrink-0 rounded-[7px] px-2.5 text-[12.5px] font-medium text-ink outline-none shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_14%,transparent)] transition-colors hover:bg-paper-2 focus-visible:ring-2 focus-visible:ring-brand/50"
            >
              Upload again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
