"use client";

import { PaymentMethods, type NewCard, type SavedCard } from "@/components/kit/variants/billing-aui-233";

const CARDS: SavedCard[] = [
  { id: "c1", brand: "visa", last4: "4242", exp: "08/28", holder: "Astabyte Studio" },
  { id: "c2", brand: "mastercard", last4: "8810", exp: "01/27", holder: "Nadia Rahma" },
];

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// Cards ending in 0002 are declined, like a test card.
const add = async (card: NewCard): Promise<SavedCard> => {
  await wait(900);
  if (card.number.endsWith("0002")) throw new Error("Your bank declined this card. Try another card or call your bank.");
  const [m, y] = card.exp.split("/").map((s) => s.trim());
  return { id: `c-${card.number.slice(-4)}`, brand: card.brand, last4: card.number.slice(-4), exp: `${m}/${y}`, holder: card.name };
};

export default function Demo() {
  return (
    <div className="flex min-h-[420px] w-full items-center justify-center p-5 sm:p-8">
      <PaymentMethods className="max-w-[560px]" defaultCards={CARDS} today={{ month: 12, year: 2026 }} onAdd={add} onRemove={() => wait(600)} onMakeDefault={() => wait(500)} />
    </div>
  );
}
