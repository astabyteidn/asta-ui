"use client";

import { useRef, useState } from "react";
import { Accordion } from "@/components/kit/accordion";
import { Avatar } from "@/components/kit/avatar";
import { Badge, CountBadge } from "@/components/kit/badge";
import { Button } from "@/components/kit/button";
import { Carousel } from "@/components/kit/carousel";
import { Checkout, type CheckoutLineItem } from "@/components/kit/checkout";
import { Drawer } from "@/components/kit/drawer";
import { NumberInput } from "@/components/kit/number-input";
import { Rating } from "@/components/kit/rating";
import { SegmentedControl } from "@/components/kit/segmented-control";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const I = ({ d, className = "h-4 w-4" }: { d: string; className?: string }) => (
  <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const P = {
  bag: "M3.5 5.5h9l-.7 8h-7.6zM6 5.5V4.5a2 2 0 0 1 4 0v1",
  back: "M10 3.5 5.5 8l4.5 4.5",
  truck: "M1.5 4.5h8v6h-8zM9.5 7h3l2 2v1.5h-5M4 12.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM12 12.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  box: "M2.5 5 8 2.5 13.5 5v6L8 13.5 2.5 11zM2.5 5 8 7.5 13.5 5M8 7.5v6",
  turn: "M3 6.5h7.5a3 3 0 0 1 0 6H6M5.5 4 3 6.5 5.5 9",
  x: "m4 4 8 8M12 4l-8 8",
  lock: "M4 7.5h8v6H4zM5.5 7.5V5.5a2.5 2.5 0 0 1 5 0v2",
};

/** A plain img tag, like the kit uses, so the app stays framework-free. Always sized and lazy. */
function Img({ src, w, h, alt = "", className }: { src: string; w: number; h: number; alt?: string; className?: string }) {
  return <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" draggable={false} className={className} />;
}

interface Print {
  id: string;
  name: string;
  kind: string;
  year: string;
  src: string;
  w: number;
  h: number;
  /** Where the detail shot zooms in, as an object-position. */
  focus: string;
  rating: number;
  reviews: number;
}

const PRINTS: Print[] = [
  { id: "poppy", name: "Poppy Field", kind: "Landscape", year: "1873", src: "/lab/art/poppies.webp", w: 1200, h: 887, focus: "30% 70%", rating: 4.5, reviews: 212 },
  { id: "riverbank", name: "Riverbank", kind: "Figure study", year: "1884", src: "/lab/art/bathers.webp", w: 1200, h: 796, focus: "45% 55%", rating: 4.5, reviews: 96 },
  { id: "picnic", name: "Island Picnic", kind: "Pointillist study", year: "1886", src: "/lab/art/grande-jatte.webp", w: 1200, h: 798, focus: "70% 60%", rating: 5, reviews: 148 },
  { id: "frost", name: "Frost Morning", kind: "Winter landscape", year: "1873", src: "/lab/art/hoarfrost.webp", w: 1055, h: 742, focus: "50% 70%", rating: 4, reviews: 41 },
  { id: "wheat", name: "Wheat Field", kind: "Summer landscape", year: "1889", src: "/lab/art/wheat.webp", w: 1200, h: 954, focus: "55% 40%", rating: 4.5, reviews: 187 },
  { id: "parasol", name: "The Parasol", kind: "Portrait", year: "1875", src: "/lab/art/parasol.webp", w: 900, h: 1115, focus: "50% 25%", rating: 5, reviews: 73 },
];

type Frame = "black" | "white" | "none";
type Size = "s" | "m" | "l";
const SIZES: Record<Size, { label: string; print: number; framed: number }> = {
  s: { label: "30 × 40 cm", print: 48, framed: 89 },
  m: { label: "50 × 70 cm", print: 86, framed: 149 },
  l: { label: "70 × 100 cm", print: 140, framed: 229 },
};
const FRAMES: Record<Frame, string> = { black: "Black frame", white: "White frame", none: "Print only" };

const price = (size: Size, frame: Frame) => (frame === "none" ? SIZES[size].print : SIZES[size].framed);
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const REVIEWS = [
  { name: "Laila Haddad", when: "Nov 21", stars: 5, text: "The paper has a soft texture and the colours are calm, not oversaturated. The black frame arrived without a scratch." },
  { name: "Mateo Ruiz", when: "Nov 9", stars: 4.5, text: "Hung it in the hallway the day it came. The mat makes the 50 × 70 look bigger than it is." },
  { name: "Priya Nair", when: "Oct 30", stars: 4, text: "Lovely print. Shipping took five days instead of three, but the packaging was solid." },
];

const ACCORDION = [
  {
    id: "details",
    title: "Print details",
    content: "Giclée print on 310 gsm cotton rag paper with archival inks rated for 100 years indoors. Framed prints come in solid ash with a 5 cm cotton mat and acrylic glazing.",
  },
  {
    id: "shipping",
    title: "Shipping",
    content: "Printed to order and shipped in 2–3 business days. Free standard shipping on orders over $150. Framed prints ship in a corner-protected crate.",
  },
  {
    id: "returns",
    title: "Returns",
    content: "Not right on the wall? Send it back within 30 days in the original packaging for a full refund. We cover return shipping on damaged items.",
  },
];

/** The print on a wall, in the chosen frame. */
function Framed({ p, frame }: { p: Print; frame: Frame }) {
  return (
    <div className="grid aspect-[4/3] place-items-center bg-paper-2">
      <div
        className={cx(
          "transition-[background-color,box-shadow] duration-300",
          p.h > p.w ? "w-[44%]" : "w-[70%]",
          frame === "black" && "bg-ink p-[2.2%]",
          frame === "white" && "bg-paper p-[2.2%] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)]",
          frame === "none" ? "p-0" : "shadow-[0_24px_40px_-24px_rgb(0_0_0/0.45)]",
        )}
      >
        <div className={cx(frame === "none" ? "p-0 shadow-[0_14px_28px_-18px_rgb(0_0_0/0.4)]" : "bg-paper p-[7%]")}>
          <Img src={p.src} w={p.w} h={p.h} alt={`${p.name}, ${FRAMES[frame].toLowerCase()}`} className="block h-auto w-full" />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<"shop" | "checkout">("shop");
  const [pid, setPid] = useState("poppy");
  const [frame, setFrame] = useState<Frame>("black");
  const [size, setSize] = useState<Size>("m");
  const [qty, setQty] = useState(1);
  const [slide, setSlide] = useState(0);
  const [bag, setBag] = useState<CheckoutLineItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [order, setOrder] = useState<CheckoutLineItem[]>([]);
  const scroller = useRef<HTMLDivElement>(null);

  const p = PRINTS.find((x) => x.id === pid)!;
  const unit = price(size, frame);
  const count = bag.reduce((n, i) => n + i.qty, 0);
  const subtotal = bag.reduce((n, i) => n + i.price * i.qty, 0);
  const toTop = () => scroller.current?.scrollTo({ top: 0 });
  const home = () => {
    setView("shop");
    toTop();
  };

  const add = () => {
    const id = `${p.id}-${frame}-${size}`;
    setBag((b) => {
      const hit = b.find((i) => i.id === id);
      if (hit) return b.map((i) => (i.id === id ? { ...i, qty: Math.min(10, i.qty + qty) } : i));
      return [...b, { id, name: `${p.name} print`, variant: `${SIZES[size].label} · ${FRAMES[frame]}`, price: unit, qty, image: p.src }];
    });
    setBagOpen(true);
  };
  const checkout = () => {
    setOrder(bag);
    setBagOpen(false);
    setView("checkout");
    toTop();
  };
  const openPrint = (id: string) => {
    setPid(id);
    setSlide(0);
    setQty(1);
    toTop();
  };

  const slides = [
    <Framed key="framed" p={p} frame={frame} />,
    <div key="detail" className="relative aspect-[4/3] overflow-hidden bg-paper-2">
      <Img src={p.src} w={p.w} h={p.h} alt={`${p.name}, close-up of the paper texture`} className="absolute inset-0 h-full w-full scale-[1.8] object-cover" />
    </div>,
    <div key="full" className="relative aspect-[4/3] overflow-hidden bg-paper-2">
      <Img src={p.src} w={p.w} h={p.h} alt={`${p.name}, full image`} className="absolute inset-0 h-full w-full object-cover" />
    </div>,
  ];
  const thumbs = ["Framed", "Detail", "Full image"];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-paper text-ink">
      {/* Store header */}
      <header className="flex h-14 shrink-0 items-center gap-6 px-4 shadow-[inset_0_-1px_0_color-mix(in_srgb,var(--color-ink)_8%,transparent)] md:px-6">
        <button type="button" onClick={home} className="flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
          <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-ink text-[13px] font-semibold text-paper">A</span>
          <span className="text-[14.5px] font-medium tracking-[-0.01em]">Astabyte Supply</span>
        </button>
        <nav aria-label="Shop" className="flex gap-5 text-[13.5px] text-ink-2 max-md:hidden">
          {["Prints", "Frames", "Gift cards"].map((n, i) => (
            <button key={n} type="button" onClick={i === 0 ? home : undefined} className={cx("rounded outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50", i === 0 && "font-medium text-ink")}>
              {n}
            </button>
          ))}
        </nav>
        <Button variant="ghost" size="sm" className="relative ml-auto" onClick={() => setBagOpen(true)} aria-label={`Bag, ${count} ${count === 1 ? "item" : "items"}`} iconLeft={<I d={P.bag} />}>
          <span className="max-sm:hidden">Bag</span>
          <CountBadge count={count} className="absolute -right-1 -top-1" />
        </Button>
      </header>

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {view === "shop" ? (
          <div className="mx-auto w-full max-w-[1160px] px-4 pb-16 pt-6 md:px-8">
            <p className="text-[12.5px] text-mute">
              Prints <span aria-hidden>/</span> Landscapes <span aria-hidden>/</span> <span className="text-ink-2">{p.name}</span>
            </p>

            <div className="mt-4 grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-12">
              {/* Gallery */}
              <div className="min-w-0">
                <Carousel key={p.id} label={`${p.name} photos`} index={slide} onIndexChange={setSlide}>
                  {slides}
                </Carousel>
                <div className="mt-3 flex gap-2" role="group" aria-label="Choose a photo">
                  {thumbs.map((t, i) => (
                    <button
                      key={t}
                      type="button"
                      aria-label={`Show ${t.toLowerCase()} photo`}
                      aria-current={slide === i || undefined}
                      onClick={() => setSlide(i)}
                      className={cx(
                        "relative h-16 w-20 overflow-hidden rounded-[8px] bg-paper-2 outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-brand/50",
                        slide === i ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent)] hover:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_30%,transparent)]",
                      )}
                    >
                      <Img src={p.src} w={160} h={128} className={cx("absolute inset-[3px] h-[calc(100%-6px)] w-[calc(100%-6px)] rounded-[6px] object-cover", i === 0 && "p-2", i === 1 && "scale-[1.8]")} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Product info */}
              <div className="flex min-w-0 flex-col">
                <div className="flex items-center gap-2">
                  <Badge size="sm" tone="accent">
                    Printed to order
                  </Badge>
                  <span className="text-[12.5px] text-mute">
                    {p.kind} · {p.year}
                  </span>
                </div>
                <h1 className="mt-3 text-[30px] font-medium leading-tight tracking-[-0.03em]">{p.name}</h1>
                <p className="mt-1 text-[14px] text-ink-2">Giclée print on cotton rag paper</p>
                <a href="#reviews" className="mt-3 flex w-max items-center gap-2 rounded-md text-[13px] text-ink-2 outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/50">
                  <Rating key={p.id} value={p.rating} readOnly allowHalf size="sm" label={`Rated ${p.rating} out of 5`} />
                  <span className="tabular-nums">
                    {p.rating.toFixed(1)} · {p.reviews} reviews
                  </span>
                </a>
                <p className="mt-5 text-[26px] font-medium tabular-nums tracking-[-0.02em]">
                  {usd.format(unit)}
                  {qty > 1 && <span className="ml-2 text-[14px] font-normal text-mute">{usd.format(unit * qty)} for {qty}</span>}
                </p>

                <div className="mt-6 flex flex-col gap-5">
                  <div>
                    <p className="mb-2 text-[13px] font-medium">
                      Frame
                    </p>
                    <SegmentedControl full label="Frame" value={frame} onChange={(v) => setFrame(v as Frame)} segments={(Object.keys(FRAMES) as Frame[]).map((f) => ({ value: f, label: f === "none" ? "No frame" : FRAMES[f].replace(" frame", "") }))} />
                  </div>
                  <div>
                    <div className="mb-2 flex items-baseline justify-between">
                      <p className="text-[13px] font-medium">Size</p>
                      <span className="text-[12px] text-mute">Image area, mat included</span>
                    </div>
                    <SegmentedControl full label="Size" value={size} onChange={(v) => setSize(v as Size)} segments={(Object.keys(SIZES) as Size[]).map((s) => ({ value: s, label: SIZES[s].label }))} />
                  </div>
                  <div>
                    <p className="mb-2 text-[13px] font-medium">Quantity</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <NumberInput label="Quantity" name="qty" value={qty} onChange={setQty} min={1} max={10} />
                      <Button variant="accent" size="lg" className="min-w-[200px] flex-1" iconLeft={<I d={P.bag} />} onClick={add}>
                        Add to bag
                      </Button>
                    </div>
                  </div>
                </div>

                <ul className="mt-6 grid gap-2.5 text-[13px] text-ink-2">
                  {[
                    [P.truck, "Free shipping on orders over $150"],
                    [P.box, "Printed and shipped in 2–3 business days"],
                    [P.turn, "30-day returns"],
                  ].map(([d, t]) => (
                    <li key={t} className="flex items-center gap-2.5">
                      <I d={d} className="h-4 w-4 text-mute" />
                      {t}
                    </li>
                  ))}
                </ul>

                <Accordion items={ACCORDION} defaultOpen={["details"]} className="mt-6" />
              </div>
            </div>

            {/* Reviews */}
            <section id="reviews" aria-labelledby="st-reviews" className="mt-16 scroll-mt-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="st-reviews" className="text-[20px] font-medium tracking-[-0.02em]">
                    Reviews
                  </h2>
                  <p className="mt-1 flex items-center gap-2 text-[13px] text-mute">
                    <span className="text-[22px] font-medium tabular-nums tracking-[-0.03em] text-ink">{p.rating.toFixed(1)}</span>
                    out of 5 · {p.reviews} reviews
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {REVIEWS.map((r) => (
                  <figure key={r.name} className="flex flex-col gap-3 rounded-[12px] bg-paper-2 p-5">
                    <Rating value={r.stars} readOnly allowHalf size="sm" label={`${r.stars} out of 5`} />
                    <blockquote className="text-[13.5px] leading-relaxed text-ink-2">{r.text}</blockquote>
                    <figcaption className="mt-auto flex items-center gap-2.5 pt-1">
                      <Avatar name={r.name} size="xs" />
                      <span className="text-[13px] font-medium">{r.name}</span>
                      <span className="ml-auto text-[12px] text-mute">{r.when}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>

            {/* More prints */}
            <section aria-labelledby="st-more" className="mt-16">
              <h2 id="st-more" className="text-[20px] font-medium tracking-[-0.02em]">
                More prints
              </h2>
              <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-5">
                {PRINTS.filter((x) => x.id !== p.id).map((x) => (
                  <li key={x.id}>
                    <button type="button" onClick={() => openPrint(x.id)} className="group/card block w-full rounded-[12px] text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/50">
                      <span className="grid aspect-square place-items-center overflow-hidden rounded-[12px] bg-paper-2 p-5">
                        <Img src={x.src} w={x.w} h={x.h} alt="" className="h-full w-full object-contain transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/card:scale-[1.04]" />
                      </span>
                      <span className="mt-2.5 block text-[13.5px] font-medium">{x.name}</span>
                      <span className="block text-[12.5px] tabular-nums text-mute">From {usd.format(SIZES.s.print)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[1000px] px-4 pb-16 pt-5 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button variant="ghost" size="sm" className="-ml-3" iconLeft={<I d={P.back} />} onClick={home}>
                Back to shop
              </Button>
              <span className="flex items-center gap-1.5 text-[12.5px] text-mute">
                <I d={P.lock} className="h-3.5 w-3.5" />
                Secure checkout
              </span>
            </div>
            <h1 className="mb-6 mt-3 text-[26px] font-medium tracking-[-0.03em]">Checkout</h1>
            {order.length ? (
              <>
                <Checkout
                  items={order}
                  taxRate={0.08}
                  promoCodes={{ PRINTS10: 0.1 }}
                  shippingOptions={[
                    { id: "standard", label: "Standard", eta: "3–5 business days", price: 0 },
                    { id: "express", label: "Express", eta: "1–2 business days", price: 18 },
                  ]}
                  onItemsChange={setBag}
                  onPay={({ details }) =>
                    new Promise<void>((resolve, reject) =>
                      setTimeout(() => {
                        if (details.cardNumber.endsWith("0000")) return reject(new Error("Your card was declined. Try another card."));
                        setBag([]);
                        resolve();
                      }, 1400),
                    )
                  }
                />
                <p className="mt-8 flex flex-wrap items-center gap-2 text-[12.5px] text-mute">
                  <Badge size="sm">Test mode</Badge>
                  Any 16 digits and a future date work. A card ending in 0000 is declined. Try the code PRINTS10.
                </p>
              </>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-[14px] bg-paper-2 p-8">
                <p className="text-[15px] font-medium">Your bag is empty</p>
                <p className="text-[13.5px] text-mute">Pick a print and a frame, then come back here to pay.</p>
                <Button size="sm" onClick={home}>
                  Browse prints
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <Drawer
        contained
        open={bagOpen}
        onOpenChange={setBagOpen}
        title="Your bag"
        description={count ? `${count} ${count === 1 ? "item" : "items"}` : "Nothing here yet"}
        footer={
          bag.length ? (
            <>
              <Button variant="outline" onClick={() => setBagOpen(false)}>
                Keep shopping
              </Button>
              <Button data-autofocus variant="accent" onClick={checkout}>
                Check out · {usd.format(subtotal)}
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setBagOpen(false)}>
              Browse prints
            </Button>
          )
        }
      >
        {bag.length ? (
          <div className="flex flex-col gap-4">
            <ul className="flex flex-col gap-4">
              {bag.map((i) => (
                <li key={i.id} className="flex gap-3">
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-[10px] bg-paper-2 p-2">
                    <Img src={i.image!} w={128} h={128} className="h-full w-full object-contain" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-[13.5px] font-medium">{i.name}</p>
                      <p className="text-[13px] tabular-nums">{usd.format(i.price * i.qty)}</p>
                    </div>
                    <p className="text-[12px] text-mute">{i.variant}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <NumberInput size="sm" label={`Quantity of ${i.name}`} value={i.qty} min={1} max={10} onChange={(q) => setBag((b) => b.map((x) => (x.id === i.id ? { ...x, qty: q } : x)))} />
                      <Button size="xs" variant="ghost" onClick={() => setBag((b) => b.filter((x) => x.id !== i.id))}>
                        Remove
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex justify-between rounded-[10px] bg-paper-2 px-4 py-3 text-[13.5px]">
              <span className="text-mute">Subtotal</span>
              <span className="font-medium tabular-nums">{usd.format(subtotal)}</span>
            </div>
            <p className="text-[12px] text-mute">{subtotal >= 150 ? "Free standard shipping on this order." : `Add ${usd.format(150 - subtotal)} more for free shipping.`} Tax is added at checkout.</p>
          </div>
        ) : (
          <p className="text-[13.5px] text-mute">Your bag is empty. Pick a frame and size, then press Add to bag.</p>
        )}
      </Drawer>
    </div>
  );
}
