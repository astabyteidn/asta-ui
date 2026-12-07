"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/kit/button";
import { CartQuantity } from "@/components/kit/variants/number-input-aui-148";

const PRODUCTS = [
  { id: "tote", name: "Canvas tote bag", note: "Natural, 40 × 38 cm", price: 129_000, stock: 4, art: "M7 9h10l-1 10H8L7 9ZM9.5 9a2.5 2.5 0 0 1 5 0" },
  { id: "note", name: "Dot grid notebook", note: "A5, 120 pages", price: 85_000, stock: 20, art: "M7 4.5h9.5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H7ZM7 4.5v15M10 8.5h5" },
  { id: "stick", name: "Sticker pack", note: "12 matte stickers", price: 35_000, stock: 0, art: "M6 6h9l3 3v9H6ZM15 6v3h3" },
];

const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function Demo() {
  const [cart, setCart] = useState<Record<string, number>>({ note: 2 });
  const [saving, setSaving] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(t.current), []);

  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = PRODUCTS.reduce((a, p) => a + (cart[p.id] ?? 0) * p.price, 0);

  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_1px_0_var(--color-highlight),0_0_0_1px_color-mix(in_srgb,var(--color-ink)_8%,transparent),0_1px_2px_color-mix(in_srgb,var(--color-ink)_5%,transparent),0_12px_32px_-14px_color-mix(in_srgb,var(--color-ink)_20%,transparent)] p-2">
        <div className="flex items-center justify-between gap-3 px-4 pb-3 pt-3.5 sm:px-5">
          <div>
            <p className="text-[15px] font-medium tracking-[-0.015em] text-ink">Astabyte store</p>
            <p className="text-[13px] text-mute">Ships from Bandung in 1–2 days</p>
          </div>
          <p className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-paper-2 px-2 py-1 text-[12px] font-medium text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3.5 4.5h2l2 11h10.5l2-8H7M9.5 19.5h.01M17 19.5h.01" />
            </svg>
            <span className="tabular-nums">{count}</span> in cart
          </p>
        </div>
        <ul className="flex flex-col">
          {PRODUCTS.map((p) => (
            <li key={p.id} className="flex items-center gap-3.5 rounded-[10px] px-2 py-2.5 transition-[background-color] duration-150 hover:bg-paper-2/70 sm:px-3">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[10px] bg-paper-2 text-ink-2 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={p.art} />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink">{p.name}</p>
                <p className="truncate text-[12px] text-mute">
                  {p.note}
                  {p.stock > 0 && p.stock < 5 && <span className="text-ink-2"> · {p.stock} left</span>}
                </p>
                <p className="mt-0.5 whitespace-nowrap text-[13px] font-medium tabular-nums text-ink-2">{rp(p.price)}</p>
              </div>
              <CartQuantity
                className="w-[112px] shrink-0 sm:w-[120px]"
                size="sm"
                product={p.name}
                stock={p.stock}
                addLabel="Add"
                value={cart[p.id] ?? 0}
                busy={saving === p.id}
                onChange={(n) => {
                  setCart((c) => ({ ...c, [p.id]: n }));
                  setSaving(p.id);
                  clearTimeout(t.current);
                  t.current = setTimeout(() => setSaving(null), 450);
                }}
              />
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-paper-2 px-4 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_6%,transparent)]">
          <div>
            <p className="text-[12px] text-mute">Subtotal</p>
            <p className="whitespace-nowrap text-[20px] font-medium leading-tight tracking-[-0.03em] tabular-nums text-ink">{rp(total)}</p>
          </div>
          <Button disabled={count === 0}>{count === 0 ? "Cart is empty" : `Check out ${count} ${count === 1 ? "item" : "items"}`}</Button>
        </div>
      </div>
    </div>
  );
}
