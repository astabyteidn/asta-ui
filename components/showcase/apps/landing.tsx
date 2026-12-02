"use client";

import { useRef } from "react";
import { Accordion, type AccordionItem } from "@/components/kit/accordion";
import { AnnouncementBar, type AnnouncementMessage } from "@/components/kit/announcement-bar";
import { Badge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { CookieConsent } from "@/components/kit/cookie-consent";
import { Footer, type FooterColumn } from "@/components/kit/footer";
import { Navbar, type NavItem } from "@/components/kit/navbar";
import { Pricing, type Plan } from "@/components/kit/pricing";
import { StatCard } from "@/components/kit/stat-card";
import { Testimonials, type Testimonial } from "@/components/kit/testimonials";

const icon = (d: string) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

const I = {
  deploy: "M8 13.5V5M4.5 8.5 8 5l3.5 3.5M3 2.5h10",
  db: "M3 4.5c0-1.1 2.2-2 5-2s5 .9 5 2-2.2 2-5 2-5-.9-5-2Zm0 0v7c0 1.1 2.2 2 5 2s5-.9 5-2v-7M3 8c0 1.1 2.2 2 5 2s5-.9 5-2",
  edge: "M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12ZM2 8h12M8 2c1.6 1.7 2.4 3.7 2.4 6S9.6 12.3 8 14c-1.6-1.7-2.4-3.7-2.4-6S6.4 3.7 8 2Z",
  preview: "M2.5 3.5h11v9h-11zM2.5 6h11M5 9l1.5 1.5L9.5 8",
  logs: "M2.5 4h11M2.5 8h7M2.5 12h9",
  lock: "M4 7.5h8v6H4zM5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2",
  scale: "M2.5 13.5h11M4 13.5V9M8 13.5V5M12 13.5V2.5",
  rollback: "M3.5 6.5h6a3.5 3.5 0 0 1 0 7H6M3.5 6.5 6 4M3.5 6.5 6 9",
  book: "M4 2h6l3 3v9H4zM10 2v3h3",
  clock: "M8 4v4l2.5 1.5M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z",
  people: "M5.5 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM2 13c0-2 1.5-3.5 3.5-3.5S9 11 9 13M11 7.5a1.6 1.6 0 1 0 0-3.2M11.5 9.6c1.5.3 2.5 1.6 2.5 3.4",
  status: "M2 8h3l1.5-3.5 3 7L11 8h3",
};

const ANNOUNCE: AnnouncementMessage[] = [
  { badge: "New", text: "The Jakarta region is live. Run your app close to customers in Southeast Asia.", href: "#", linkLabel: "Read the post" },
  { text: "Preview deploys now come with their own database branch.", href: "#", linkLabel: "See how" },
];

const NAV: NavItem[] = [
  {
    label: "Product",
    menu: {
      width: 600,
      tiles: [
        { title: "Deploys", description: "Push to main, get a URL.", href: "#", icon: icon(I.deploy), preview: "list" },
        { title: "Databases", description: "Postgres with branches.", href: "#", icon: icon(I.db), preview: "chart" },
        { title: "Functions", description: "Code that runs at the edge.", href: "#", icon: icon(I.edge), preview: "code" },
      ],
    },
  },
  {
    label: "Solutions",
    menu: {
      width: 620,
      columns: [
        {
          heading: "By team",
          links: [
            { title: "Startups", description: "Credits for your first year.", href: "#" },
            { title: "Agencies", description: "One account, many clients.", href: "#" },
          ],
        },
        {
          heading: "By need",
          links: [
            { title: "Ecommerce", description: "Fast pages on sale days.", href: "#" },
            { title: "AI apps", description: "Long requests, streamed.", href: "#" },
          ],
        },
      ],
      feature: { title: "Customer stories", description: "How 1,900 teams run on Astabyte Cloud.", href: "#lp-stories", cta: "Read stories" },
    },
  },
  {
    label: "Resources",
    menu: {
      list: [
        { title: "Docs", description: "Guides and reference.", href: "#", icon: icon(I.book) },
        { title: "Changelog", description: "What shipped this week.", href: "#", icon: icon(I.clock) },
        { title: "Community", description: "Ask, share, meet.", href: "#", icon: icon(I.people) },
        { title: "Status", description: "Live uptime per region.", href: "#", icon: icon(I.status) },
      ],
    },
  },
  { label: "Pricing", href: "#lp-pricing" },
];

const Logo = () => (
  <>
    <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden>
      <circle cx="7.5" cy="10" r="5.5" fill="currentColor" />
      <circle cx="12.5" cy="10" r="5.5" fill="var(--color-brand)" fillOpacity="0.85" />
    </svg>
    Astabyte Cloud
  </>
);

const DEPLOY = [
  { t: "Cloning astabyte/storefront@a41c9e2", ms: "0.4s" },
  { t: "Installing 312 packages from cache", ms: "3.1s" },
  { t: "Building 48 pages", ms: "12.6s" },
  { t: "Branching database preview-219", ms: "1.2s" },
  { t: "Rolling out to 3 regions", ms: "4.8s" },
];

const FEATURES = [
  { icon: I.deploy, title: "Deploy on push", text: "Connect a repo and every push to main goes live. No YAML to write." },
  { icon: I.preview, title: "A preview for every branch", text: "Each pull request gets its own URL and a copy of the database to test against." },
  { icon: I.db, title: "Postgres that branches", text: "Fork your data in a second, try a migration, then throw the branch away." },
  { icon: I.rollback, title: "One-click rollback", text: "Every deploy is kept. Go back to any of them in about four seconds." },
  { icon: I.scale, title: "Scales to zero", text: "Quiet apps cost nothing. Busy ones get more instances before users notice." },
  { icon: I.lock, title: "Private by default", text: "SSO, audit logs and secrets that never show up in build output." },
];

const QUOTES: Testimonial[] = [
  { quote: "We moved twelve services over a weekend and turned off three servers on Monday.", name: "Ingrid Solberg", title: "Head of Platform, Juniper Goods", rating: 5 },
  { quote: "Preview databases changed how we review. Nobody tests against staging any more.", name: "Kwame Asante", title: "CTO, Fieldnote", rating: 5 },
  { quote: "Our sale-day traffic tripled and the only thing that changed was the invoice.", name: "Yuki Tanabe", title: "Founder, Northpeak", rating: 5 },
  { quote: "Rollback is one button. We used it once, and it took four seconds.", name: "Tomasz Wrona", title: "Engineering lead, Tidewater", rating: 5 },
  { quote: "The Jakarta region cut our checkout latency in half for customers in Indonesia.", name: "Zainab Okoro", title: "Product lead, Oakline", rating: 5 },
  { quote: "Support answered with a fix, not a ticket number.", name: "Arjun Mehta", title: "COO, Brightmill", rating: 4 },
];

const PLANS: Plan[] = [
  {
    name: "Hobby",
    description: "For side projects and trying things out.",
    price: { monthly: 0, yearly: 0 },
    features: ["1 project", "100 GB bandwidth", "Shared Postgres", "Community support"],
    cta: { label: "Start free", href: "#" },
  },
  {
    name: "Pro",
    description: "For teams shipping every week.",
    price: { monthly: 20, yearly: 16 },
    features: ["Unlimited projects", "1 TB bandwidth", "Database branches", "Preview deploys", "Email support"],
    cta: { label: "Start 14-day trial", href: "#" },
    highlight: "Most picked",
  },
  {
    name: "Business",
    description: "For companies that need control.",
    price: { monthly: 90, yearly: 72 },
    features: ["Everything in Pro", "SSO and audit logs", "99.99% uptime SLA", "Dedicated regions", "A named engineer"],
    cta: { label: "Talk to sales", href: "#" },
  },
];

const FAQ: AccordionItem[] = [
  { id: "move", title: "Can I move an existing app?", content: "Yes. Connect the repo and we detect the framework. Most apps deploy on the first try. Our migration guide covers Docker, cron jobs and background workers." },
  { id: "pay", title: "What happens if I go over my plan?", content: "Nothing breaks. We email you at 80% and 100%, and extra usage is billed at the same rate as your plan. You can set a hard cap in billing settings." },
  { id: "regions", title: "Which regions do you run in?", content: "Jakarta, Singapore, Tokyo, Frankfurt, Virginia and Oregon. Pick one per project, or let us route each request to the nearest one." },
  { id: "data", title: "Who can see my data?", content: "Only your team. Data is encrypted at rest and in transit, and our staff can't read it without a support request you approve." },
  { id: "cancel", title: "Can I cancel any time?", content: "Yes. Downgrade or cancel from settings. Monthly plans stop at the end of the month, yearly plans are refunded for the unused months." },
];

const COLUMNS: FooterColumn[] = [
  { heading: "Product", links: [{ label: "Deploys", href: "#" }, { label: "Databases", href: "#" }, { label: "Pricing", href: "#lp-pricing" }] },
  { heading: "Company", links: [{ label: "About", href: "#" }, { label: "Careers", href: "#" }, { label: "Blog", href: "#" }] },
  { heading: "Help", links: [{ label: "Docs", href: "#" }, { label: "Status", href: "#" }, { label: "Contact", href: "#" }] },
];

const CUSTOMERS = ["Juniper Goods", "Fieldnote", "Northpeak", "Tidewater", "Oakline", "Brightmill"];

function SectionHead({ kicker, title, text }: { kicker: string; title: string; text?: string }) {
  return (
    <div className="mx-auto flex max-w-[620px] flex-col items-center gap-3 text-center">
      <p className="text-[13px] font-medium text-brand">{kicker}</p>
      <h2 className="text-[clamp(1.6rem,4cqw,2.4rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ink">{title}</h2>
      {text && <p className="text-[15px] leading-relaxed text-mute">{text}</p>}
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0 text-brand" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m3.5 8.5 3 3 6-7" />
    </svg>
  );
}

export default function App() {
  const page = useRef<HTMLDivElement>(null);

  return (
    <div className="relative h-full w-full overflow-hidden bg-paper text-ink">
      <style href="asta-sc-landing" precedence="asta">{`@keyframes asta-sc-landing-rise { from { opacity: 0; transform: translateY(10px) } }
@media (prefers-reduced-motion: reduce) { .asta-sc-landing * { animation: none !important } }`}</style>

      <div ref={page} className="asta-sc-landing @container h-full w-full overflow-y-auto overscroll-contain scroll-pt-16 [scrollbar-width:thin]">
        <AnnouncementBar messages={ANNOUNCE} label="Product news" />
        <Navbar brand={<Logo />} items={NAV} docs={{ label: "Docs", href: "#" }} cta={{ label: "Start deploying", href: "#lp-pricing" }} scrollRoot={page} />

        <main>
          {/* Hero */}
          <section className="mx-auto grid max-w-[1160px] items-center gap-12 px-4 pb-16 pt-14 sm:px-8 @min-[960px]:grid-cols-[1.05fr_1fr] @min-[960px]:pt-20">
            <div className="flex flex-col items-start gap-6" style={{ animation: "asta-sc-landing-rise .6s cubic-bezier(.16,1,.3,1) both" }}>
              <Badge tone="accent" dot>
                Jakarta region now live
              </Badge>
              <h1 className="max-w-[14ch] text-[clamp(2.3rem,6cqw,4rem)] font-medium leading-[1] tracking-[-0.045em] text-ink">Push your code. We run the rest.</h1>
              <p className="max-w-[46ch] text-[16px] leading-relaxed text-mute">
                Astabyte Cloud builds, deploys and scales your app on every push. Each branch gets a preview URL and its own copy of the database.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="accent" size="lg" nudge>
                  Start deploying
                </Button>
                <Button variant="outline" size="lg">
                  Book a demo
                </Button>
              </div>
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-mute">
                <span className="flex items-center gap-1.5">
                  <Check /> Free for hobby projects
                </span>
                <span className="flex items-center gap-1.5">
                  <Check /> No card needed
                </span>
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-3" style={{ animation: "asta-sc-landing-rise .7s cubic-bezier(.16,1,.3,1) .1s both" }}>
              <div className="overflow-hidden rounded-[14px] bg-paper shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-ink)_9%,transparent),0_24px_60px_-30px_rgb(0_0_0/0.35)]">
                <div className="flex items-center justify-between gap-3 px-4 py-3 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)]">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-medium">storefront · production</p>
                    <p className="truncate text-[12px] text-mute">feat: faster product grid · by Rani Wijaya</p>
                  </div>
                  <Badge tone="success" variant="soft" size="sm">
                    ✓ Ready
                  </Badge>
                </div>
                <ol className="flex flex-col gap-2.5 px-4 py-4 font-mono text-[12px]">
                  {DEPLOY.map((d) => (
                    <li key={d.t} className="flex items-center gap-2.5">
                      <Check />
                      <span className="min-w-0 flex-1 truncate text-ink-2">{d.t}</span>
                      <span className="tabular-nums text-mute">{d.ms}</span>
                    </li>
                  ))}
                </ol>
                <div className="flex items-center justify-between gap-3 bg-paper-2 px-4 py-3 text-[12.5px]">
                  <span className="truncate font-mono text-ink">storefront.astabyte.app</span>
                  <span className="shrink-0 text-mute">Live in 22.1s</span>
                </div>
              </div>
              <div className="grid gap-3 @min-[560px]:grid-cols-2">
                <StatCard label="p95 latency, Jakarta" value={84} suffix=" ms" delta={-38} deltaLabel="vs Singapore" data={[140, 132, 128, 120, 104, 96, 90, 84]} />
                <StatCard label="Uptime, 90 days" value={99.99} suffix="%" format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }} delta={0.02} deltaLabel="vs last quarter" data={[99.95, 99.97, 99.96, 99.98, 99.99, 99.99, 99.98, 99.99]} />
              </div>
            </div>
          </section>

          {/* Customers */}
          <section aria-label="Customers" className="mx-auto max-w-[1160px] px-4 pb-16 sm:px-8">
            <p className="text-center text-[13px] text-mute">Running on Astabyte Cloud</p>
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
              {CUSTOMERS.map((c) => (
                <li key={c} className="text-[17px] font-semibold tracking-[-0.03em] text-ink-2">
                  {c}
                </li>
              ))}
            </ul>
          </section>

          {/* Features */}
          <section id="lp-features" className="bg-paper-2 px-4 py-20 sm:px-8">
            <SectionHead kicker="Why teams switch" title="Everything between git push and a live URL." text="Six things you stop building yourself the day you move." />
            <ul className="mx-auto mt-12 grid max-w-[1100px] gap-3 @min-[620px]:grid-cols-2 @min-[960px]:grid-cols-3">
              {FEATURES.map((f) => (
                <li key={f.title} className="flex flex-col gap-3 rounded-[12px] bg-paper p-5 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_7%,transparent)]">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--color-brand)_10%,transparent)] text-brand [&_svg]:h-[18px] [&_svg]:w-[18px]">{icon(f.icon)}</span>
                  <h3 className="text-[15px] font-medium tracking-[-0.01em] text-ink">{f.title}</h3>
                  <p className="text-[14px] leading-relaxed text-mute">{f.text}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Testimonials */}
          <section id="lp-stories" className="py-20">
            <div className="px-4 sm:px-8">
              <SectionHead kicker="Customer stories" title="Teams that turned off their servers." />
            </div>
            <Testimonials items={QUOTES} className="mt-10" label="What customers say about Astabyte Cloud" />
          </section>

          {/* Pricing */}
          <section id="lp-pricing" className="px-4 pb-20 sm:px-8">
            <SectionHead kicker="Pricing" title="Start free. Pay as you grow." text="Every plan includes preview deploys and rollbacks. Prices are per member." />
            <div className="@container mx-auto mt-10 max-w-[1000px]">
              <Pricing plans={PLANS} saving="−20%" />
            </div>
          </section>

          {/* FAQ */}
          <section id="lp-faq" className="mx-auto grid max-w-[1100px] gap-10 px-4 pb-20 sm:px-8 @min-[860px]:grid-cols-[1fr_1.6fr]">
            <div className="flex flex-col gap-3">
              <p className="text-[13px] font-medium text-brand">FAQ</p>
              <h2 className="text-[clamp(1.6rem,4cqw,2.4rem)] font-medium leading-[1.08] tracking-[-0.035em]">Questions before you move?</h2>
              <p className="text-[15px] leading-relaxed text-mute">Can&apos;t find your answer? Our engineers reply within a working day.</p>
              <Button variant="outline" size="md" className="mt-2 self-start">
                Contact support
              </Button>
            </div>
            <Accordion items={FAQ} defaultOpen={["move"]} />
          </section>

          {/* CTA */}
          <section className="px-4 pb-6 sm:px-8">
            <div className="mx-auto flex max-w-[1100px] flex-col items-start justify-between gap-6 rounded-[14px] bg-brand px-6 py-10 text-on-brand sm:px-10 @min-[760px]:flex-row @min-[760px]:items-center">
              <div className="flex flex-col gap-2">
                <h2 className="text-[clamp(1.4rem,3.4cqw,2rem)] font-medium leading-tight tracking-[-0.03em]">Your next deploy could be here.</h2>
                <p className="text-[15px]">Connect a repo in under a minute. Free until you need more.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button variant="solid" size="lg">
                  Connect a repo
                </Button>
                <Button variant="ghost" size="lg" className="text-on-brand hover:bg-on-brand/10 hover:text-on-brand">
                  Read the docs
                </Button>
              </div>
            </div>
          </section>
        </main>

        <div className="px-4 pb-6 pt-6 sm:px-8">
          <Footer
            className="mx-auto w-full max-w-[1100px]"
            brand={<Logo />}
            tagline="Deploys, databases and functions for teams that ship. One short letter a month."
            columns={COLUMNS}
            wordmark="Astabyte"
            legal={
              <>
                <span>© 2026 Astabyte</span>
                <span>Privacy · Terms · Cookies</span>
              </>
            }
          />
        </div>
      </div>

      <CookieConsent contained position="bottom-left" policyHref="#" />
    </div>
  );
}
