"use client";

import { LinkPreviewCard } from "@/components/kit/variants/hover-card-aui-169";

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <article className="w-full max-w-[560px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-5 sm:p-7">
        <p className="flex items-center gap-2 text-[12px] text-mute">
          <span className="rounded-[6px] bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] px-1.5 py-0.5 text-[11.5px] font-medium text-brand">Improved</span>
          <span className="tabular-nums">3 December 2026</span>
        </p>
        <h3 className="mt-3 text-balance text-[20px] font-medium tracking-[-0.025em] text-ink">Faster exports in Astabyte Canvas</h3>
        <p className="mt-3 text-pretty text-[14.5px] leading-[1.7] text-ink-2">
          Video exports now render on the server, so a 30-second clip takes about 8 seconds. The details are in the{" "}
          <LinkPreviewCard
            href="https://design.astabyte.com/blog/server-exports"
            preview={{
              title: "How we moved video export to the server",
              description: "Chromium in a container, a render queue in Postgres and why we stopped encoding in the browser.",
              meta: "7 min read",
            }}
          >
            engineering write-up
          </LinkPreviewCard>
          . If your team still uses the old flow, the{" "}
          <LinkPreviewCard
            href="https://ui.astabyte.com/docs/export"
            preview={{ title: "Export settings", description: "Pick a frame rate, a size and where the file goes. Covers PNG, MP4 and GIF.", domain: "docs.astabyte.com", meta: "Docs · updated today" }}
          >
            export guide
          </LinkPreviewCard>{" "}
          walks through the new settings in a few minutes.
        </p>
        <p className="mt-5 border-t border-line pt-4 text-[12.5px] text-mute">Hover a link, or Tab to it with the keyboard.</p>
      </article>
    </div>
  );
}
