"use client";

import { Footer, type FooterColumn } from "@/components/kit/footer";

const COLUMNS: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Analytics", href: "#" }, { label: "Automations", href: "#" }, { label: "Pricing", href: "#" }] },
  { heading: "Company", links: [{ label: "About", href: "#" }, { label: "Careers", href: "#" }, { label: "Blog", href: "#" }] },
  { heading: "Help", links: [{ label: "Docs", href: "#" }, { label: "Status", href: "#" }, { label: "Contact", href: "#" }] },
];

export default function FooterDemo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-4 sm:p-8">
      <Footer
        className="w-full max-w-[880px]"
        brand={
          <>
            <svg viewBox="0 0 20 20" className="h-5 w-5 text-brand" aria-hidden>
              <circle cx="7.5" cy="10" r="5.5" fill="currentColor" />
              <circle cx="12.5" cy="10" r="5.5" fill="currentColor" fillOpacity="0.5" />
            </svg>
            Astabyte
          </>
        }
        tagline="Clear numbers for small teams. One short letter a month, and no more."
        columns={COLUMNS}
        wordmark="Astabyte"
        legal={
          <>
            <span>© 2026 Astabyte</span>
            <span>Privacy · Terms</span>
          </>
        }
      />
    </div>
  );
}
