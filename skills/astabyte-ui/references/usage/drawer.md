# Drawer (`drawer`)

Install: `pnpm dlx asta-ui@latest add drawer`. Import from `@/components/astabyte/drawer`. Page: https://ui.astabyte.com/drawer

## API

```tsx
export type DrawerSide = "right" | "left" | "bottom";

export interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Which edge the sheet slides in from. */
  side?: DrawerSide;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons row pinned to the bottom of the sheet. */
  footer?: ReactNode;
  /** Keep the overlay inside the nearest positioned parent instead of the whole viewport. */
  contained?: boolean;
  /** Drag the header toward the edge to close. Set false to turn that off. */
  draggable?: boolean;
  className?: string;
}

export function Drawer({ open, onOpenChange, side = "right", title, description, children, footer, contained = false, draggable = true, className }: DrawerProps)
```

## Example

```tsx
"use client";

import { useState } from "react";
import { Avatar } from "@/components/astabyte/avatar";
import { Badge } from "@/components/astabyte/badge";
import { Button } from "@/components/astabyte/button";
import { Checkbox } from "@/components/astabyte/checkbox";
import { Drawer, type DrawerSide } from "@/components/astabyte/drawer";

type Status = "Paid" | "Shipped" | "Refunded";
const ORDERS: { id: string; who: string; when: string; total: string; status: Status }[] = [
  { id: "10482", who: "Ana Lindqvist", when: "Today at 09:41", total: "$123.00", status: "Paid" },
  { id: "10481", who: "Kenji Moto", when: "Yesterday", total: "$68.00", status: "Shipped" },
  { id: "10480", who: "Priya Nair", when: "Monday", total: "$34.00", status: "Refunded" },
];
const ITEMS = [
  { name: "Poppy field print", detail: "50 × 70 cm", price: "$89.00", image: "/lab/art/poppies.webp" },
  { name: "Parasol print", detail: "30 × 40 cm", price: "$34.00", image: "/lab/art/parasol.webp" },
];

export default function DrawerDemo() {
  const [side, setSide] = useState<DrawerSide | null>(null);
  const [shipped, setShipped] = useState(false);
  const [show, setShow] = useState<Status[]>(["Paid", "Shipped", "Refunded"]);
  const close = () => setSide(null);
  const orders = ORDERS.map((o, i) => (i === 0 && shipped ? { ...o, status: "Shipped" as Status } : o));

  return (
    <div className="relative min-h-[500px] w-full overflow-hidden rounded-xl bg-paper-2">
      <div data-drawer-page className="min-h-[500px] rounded-xl bg-paper p-4 sm:p-7">
        <header className="flex items-center gap-2 pb-4">
          <h3 className="mr-auto text-[17px] font-medium tracking-[-0.02em] text-ink">Orders</h3>
          <Button size="sm" variant="ghost" onClick={() => setSide("bottom")}>
            Share
          </Button>
          <Button size="sm" variant="outline" onClick={() => setSide("left")}>
            Filters
          </Button>
        </header>
        <ul className="flex flex-col gap-1">
          {orders
            .filter((o) => show.includes(o.status))
            .map((o) => {
              const first = o.id === ORDERS[0].id;
              return (
                <li key={o.id} className={`flex items-center gap-3 rounded-xl p-3 ${first ? "bg-[color-mix(in_srgb,var(--color-brand)_8%,transparent)]" : ""}`}>
                  <Avatar name={o.who} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-ink">{o.who}</p>
                    <p className="truncate text-[12.5px] text-mute">{o.when}</p>
                  </div>
                  <span className="hidden sm:block">
                    <Badge size="sm" tone={o.status === "Paid" ? "accent" : "neutral"}>
                      {o.status}
                    </Badge>
                  </span>
                  <span className="text-right text-[13.5px] tabular-nums text-ink sm:w-16">{o.total}</span>
                  {first && (
                    <Button size="sm" variant="accent" onClick={() => setSide("right")}>
                      View order
                    </Button>
                  )}
                </li>
              );
            })}
        </ul>
      </div>

      <Drawer
        contained
        open={side === "right"}
        onOpenChange={close}
        side="right"
        title="Order #10482"
        description="Placed today at 09:41"
        footer={
          <>
            <Button variant="outline" onClick={close}>
              Refund
            </Button>
            <Button
              variant="accent"
              data-autofocus
              disabled={shipped}
              onClick={() => {
                setShipped(true);
                close();
              }}
            >
              {shipped ? "Shipped" : "Mark as shipped"}
            </Button>
          </>
        }
      >
        <ul className="flex flex-col gap-3">
          {ITEMS.map((i) => (
            <li key={i.name} className="flex items-center gap-3">
              <img src={i.image} alt="" width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-ink">{i.name}</p>
                <p className="text-[12.5px] text-mute">{i.detail}</p>
              </div>
              <span className="text-[13.5px] tabular-nums text-ink">{i.price}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 rounded-[10px] bg-paper-2 px-4 py-3 text-[13.5px]">
          <div className="flex justify-between py-1">
            <dt className="text-mute">Shipping</dt>
            <dd className="text-ink">Free</dd>
          </div>
          <div className="flex justify-between py-1 font-medium">
            <dt className="text-ink">Total</dt>
            <dd className="tabular-nums text-ink">$123.00</dd>
          </div>
        </dl>
      </Drawer>

      <Drawer contained open={side === "left"} onOpenChange={close} side="left" title="Filters" description="Choose the orders you want to see.">
        <div className="flex flex-col gap-4">
          {(["Paid", "Shipped", "Refunded"] as const).map((s) => (
            <Checkbox
              key={s}
              label={s}
              description={orders.filter((o) => o.status === s).map((o) => o.who).join(", ") || "None"}
              checked={show.includes(s)}
              onCheckedChange={(on) => setShow((all) => (on ? [...all, s] : all.filter((x) => x !== s)))}
            />
          ))}
        </div>
      </Drawer>

      <Drawer contained open={side === "bottom"} onOpenChange={close} side="bottom" title="Share this list" description="Drag this sheet down to close it.">
        <div className="flex gap-2">
          <Button variant="accent" className="flex-1" onClick={close}>
            Copy link
          </Button>
          <Button variant="outline" className="flex-1" onClick={close}>
            Send by email
          </Button>
        </div>
      </Drawer>
    </div>
  );
}
```
