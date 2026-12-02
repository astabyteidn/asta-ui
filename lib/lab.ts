// Metadata eksperimen lab (aman untuk server & client). Komponennya dipetakan lewat slug
// di `components/lab/components.ts`. Judul, deskripsi dan urutan bisa ditimpa lewat CMS
// (koleksi `lab`, slug sama) — lihat `mergeLab`.
import type { LabEntry } from "./types";

/** What a component is *for*, not how you poke it. */
export const KINDS = ["Actions", "Inputs", "Feedback", "Surfaces"] as const;
export type Kind = (typeof KINDS)[number];
/** Which input it listens to — shown as a spec on each specimen. */
export type Input = "pointer" | "touch" | "keys";

export interface LabMeta {
  slug: string;
  title: string;
  kind: Kind[];
  input: Input[];
  description: string;
  /** Markdown notes from the CMS (detail page). */
  body?: string;
}

/** Catalogue number shown on each specimen, e.g. AB-L03. */
export const specimenId = (i: number) => `AB-L${String(i + 1).padStart(2, "0")}`;

export const labBlocks: LabMeta[] = [
  { slug: "hold-to-confirm", title: "Hold to confirm", kind: ["Actions"], input: ["pointer", "touch"], description: "Hold to fill. Let go early and it drains." },
  { slug: "scramble-text", title: "Scramble text", kind: ["Feedback"], input: ["pointer"], description: "Words decode letter by letter on hover — a tiny reward for curiosity." },
  { slug: "spotlight-grid", title: "Spotlight grid", kind: ["Surfaces"], input: ["pointer"], description: "One light source shared across every tile, so borders glow as the cursor passes." },
  { slug: "elastic-string", title: "Elastic string", kind: ["Feedback"], input: ["pointer", "touch"], description: "Pluck a line: it follows you, then rings back to rest." },
  { slug: "ink-trail", title: "Ink trail", kind: ["Feedback"], input: ["pointer", "touch"], description: "The pointer leaves a ribbon that thins and fades as it ages." },
  { slug: "gravity-pills", title: "Gravity words", kind: ["Surfaces"], input: ["pointer", "touch"], description: "Words as physical discs." },
  { slug: "dial-knob", title: "Rotary dial", kind: ["Inputs"], input: ["pointer", "touch", "keys"], description: "A knob you drag, scroll or turn with keys." },
  { slug: "morse-tap", title: "Morse key", kind: ["Inputs"], input: ["pointer", "touch", "keys"], description: "Tap for a dot, hold for a dash." },
  { slug: "split-flap", title: "Split-flap board", kind: ["Feedback"], input: ["pointer"], description: "Each flap steps through the alphabet until it lands, like an old departure board." },
  { slug: "combo-lock", title: "Combination lock", kind: ["Inputs"], input: ["pointer", "keys"], description: "Three wheels to drag or scroll." },
  { slug: "needle-field", title: "Needle field", kind: ["Surfaces"], input: ["pointer", "touch"], description: "A grid of compass needles that all turn to face you." },
  { slug: "snap-grid", title: "Snap to grid", kind: ["Surfaces"], input: ["pointer", "touch"], description: "Drag a block anywhere; it springs into the nearest cell." },
  { slug: "pixel-reveal", title: "Pixel reveal", kind: ["Surfaces"], input: ["pointer", "touch"], description: "Rub away a wall of pixels to read the message underneath." },
  { slug: "bubble-wrap", title: "Bubble wrap", kind: ["Feedback"], input: ["pointer", "touch"], description: "Press to pop, or drag across to pop a whole row." },
  { slug: "price-chart", title: "Price chart", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "A live price line that eases each new tick in." },
  { slug: "candlestick", title: "Candlestick chart", kind: ["Surfaces", "Inputs"], input: ["pointer", "touch", "keys"], description: "Candles stream in and the current one grows live." },
  { slug: "order-book", title: "Order book", kind: ["Feedback"], input: ["pointer"], description: "Bids and asks with easing depth bars." },
  { slug: "trade-ticket", title: "Trade ticket", kind: ["Inputs", "Actions"], input: ["pointer", "touch", "keys"], description: "Buy or sell with one slider." },
  { slug: "card-checkout", title: "Card checkout", kind: ["Inputs"], input: ["pointer", "touch", "keys"], description: "An illustrated card that fills in as you type." },
  { slug: "payment-status", title: "Payment status", kind: ["Feedback"], input: ["pointer", "touch"], description: "One ring: processing, verifying, done." },
  { slug: "pay-methods", title: "Payment methods", kind: ["Inputs"], input: ["pointer", "touch", "keys"], description: "Four ways to pay." },
  { slug: "add-to-cart", title: "Add to cart", kind: ["Actions", "Feedback"], input: ["pointer", "touch"], description: "A dot flies into the cart and the button becomes a stepper." },
  { slug: "variant-picker", title: "Product options", kind: ["Inputs"], input: ["pointer", "touch", "keys"], description: "Pick a finish, watch the product and price change." },
  { slug: "cart-drawer", title: "Free shipping bar", kind: ["Surfaces", "Feedback"], input: ["pointer", "touch"], description: "Items pop in, the bar fills, and it locks in with a check when shipping is free." },
  { slug: "plan-switcher", title: "Plan switcher", kind: ["Inputs"], input: ["pointer", "touch", "keys"], description: "Switch plans and the price rolls." },
  { slug: "shipment-tracker", title: "Shipment tracker", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "A van rides the route and pauses at each stop while the ETA counts down." },
  { slug: "payment-received", title: "Payment received", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "A payment lands as a toast, the balance rolls up and the sparkline grows a point." },
  { slug: "wishlist", title: "Wishlist", kind: ["Actions", "Feedback"], input: ["pointer", "touch", "keys"], description: "Tap a heart and it bursts, then flies into Saved and the badge pops." },
  { slug: "chat-thread", title: "Chat thread", kind: ["Inputs", "Feedback"], input: ["pointer", "touch", "keys"], description: "Typing dots grow into a reply, and your message lifts out of the composer." },
  { slug: "seat-picker", title: "Seat picker", kind: ["Inputs", "Feedback"], input: ["pointer", "touch", "keys"], description: "Pick a seat and it pops blue while the total rolls." },
  { slug: "now-playing", title: "Now playing", kind: ["Actions", "Surfaces"], input: ["pointer", "touch", "keys"], description: "The equalizer bounces while it plays." },
  { slug: "booking-slots", title: "Booking slots", kind: ["Inputs", "Actions"], input: ["pointer", "touch", "keys"], description: "Pick a day and its times stagger in." },
  { slug: "notification-stack", title: "Notification stack", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "Notifications land on top of a soft stack and the unread badge pops." },
  { slug: "token-swap", title: "Token swap", kind: ["Inputs", "Actions", "Feedback"], input: ["pointer", "touch", "keys"], description: "Type an amount and the quote rolls." },
  { slug: "watchlist", title: "Watchlist", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "Top movers re-rank live." },
  { slug: "split-bill", title: "Split bill", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "Friends join the bill and everyone's share rolls down." },
  { slug: "flash-sale", title: "Flash sale", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "Stock drains until it sells out." },
  { slug: "price-alert", title: "Price alert", kind: ["Feedback"], input: ["pointer", "touch", "keys"], description: "The price walks up to your alert line and crosses it." },
  { slug: "fallback-chain", title: "Fallback chain", kind: ["Feedback"], input: ["pointer", "touch", "keys"], description: "A request falls down a chain of models." },
  { slug: "autonomy-dial", title: "Autonomy dial", kind: ["Inputs", "Feedback"], input: ["pointer", "touch", "keys"], description: "Turn an agent from Ask me first to Runs on its own." },
  { slug: "agent-team", title: "Agent team", kind: ["Feedback", "Surfaces"], input: ["pointer", "touch", "keys"], description: "A lead agent splits a goal across subagents." },
  { slug: "change-ledger", title: "Change ledger", kind: ["Feedback", "Actions"], input: ["pointer", "touch", "keys"], description: "Every change an agent makes lands at the top of a feed." },
];

/** Apply CMS overrides (title, description, notes, order). Blocks without an entry keep code order after those with one. */
export function mergeLab(entries: LabEntry[]): LabMeta[] {
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  const merged = labBlocks.map((b, i) => {
    const e = bySlug.get(b.slug);
    return {
      meta: {
        ...b,
        title: e?.title || b.title,
        description: (typeof e?.data?.description === "string" && e.data.description) || b.description,
        body: e?.body || undefined,
      },
      order: e ? e.sort_order : 1000 + i,
    };
  });
  return merged.sort((a, b) => a.order - b.order).map((m) => m.meta);
}
