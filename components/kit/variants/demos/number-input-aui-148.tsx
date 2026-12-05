"use client";

import { useEffect, useRef, useState } from "react";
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
    <div className="flex min-h-[500px] w-full items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[520px] rounded-[14px] bg-paper shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--color-ink)_10%,transparent),0_18px_40px_-22px_rgb(0_0_0/0.3)]">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <p className="text-[15px] font-medium tracking-[-0.01em] text-ink">Astabyte store</p>
          <p className="inline-flex items-center gap-1.5 text-[13px] text-ink-2">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M3.5 4.5h2l2 11h10.5l2-8H7M9.5 19.5h.01M17 19.5h.01" />
            </svg>
            <span className="tabular-nums">{count}</span> in cart
          </p>
        </div>
        <ul className="divide-y divide-line">
          {PRODUCTS.map((p) => (
            <li key={p.id} className="flex items-center gap-3.5 px-5 py-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[10px] bg-paper-2 text-ink-2">
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={p.art} />
                </svg>
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-medium text-ink">{p.name}</p>
                <p className="truncate text-[12.5px] text-mute">{p.note}</p>
                <p className="mt-0.5 text-[13px] tabular-nums text-ink-2">{rp(p.price)}</p>
              </div>
              <CartQuantity
                className="w-[128px] shrink-0"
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4">
          <div>
            <p className="text-[12px] text-mute">Subtotal</p>
            <p className="text-[16px] font-medium tabular-nums tracking-[-0.015em] text-ink">{rp(total)}</p>
          </div>
          <button
            type="button"
            disabled={count === 0}
            className="inline-flex h-10 items-center rounded-lg bg-ink px-4 text-[14px] font-medium text-paper outline-none transition-[background-color,transform,opacity] duration-150 hover:bg-[color-mix(in_srgb,var(--color-ink)_84%,var(--color-paper))] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-45"
          >
            {count === 0 ? "Cart is empty" : `Check out ${count} ${count === 1 ? "item" : "items"}`}
          </button>
        </div>
      </div>
    </div>
  );
}
