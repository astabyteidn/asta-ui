# Checkout (`checkout`)

Install: `pnpm dlx asta-ui@latest add checkout`. Import from `@/components/astabyte/checkout`. Page: https://ui.astabyte.com/checkout

## API

```tsx
export interface CheckoutLineItem {
  id: string;
  name: string;
  /** Size, colour or plan, e.g. "Oat · M". */
  variant?: string;
  /** Unit price in major units, e.g. 48 or 12.5. */
  price: number;
  qty: number;
  image?: string;
}

export interface CheckoutShippingOption {
  id: string;
  label: string;
  /** e.g. "2–4 business days". */
  eta: string;
  price: number;
}

export interface CheckoutDetails {
  email: string;
  name: string;
  address: string;
  city: string;
  postal: string;
  country: string;
  shipping: string;
  /** Digits only. */
  cardNumber: string;
  /** "MM/YY". */
  cardExpiry: string;
  cardCvc: string;
}

export interface CheckoutProps {
  /**
   * The cart. The buyer can change quantities inside the checkout, and `onItemsChange` reports each change.
   * Pass a new array (a new identity) to replace the cart: the internal copy resets to it. Keep the same
   * array identity between renders if you don't want to discard the buyer's quantity changes.
   */
  items: CheckoutLineItem[];
  /** Runs when Pay is pressed and every field is valid. Reject to show the error and let the buyer retry. */
  onPay: (order: { details: CheckoutDetails; items: CheckoutLineItem[]; total: number }) => Promise<unknown>;
  shippingOptions?: CheckoutShippingOption[];
  countries?: { value: string; label: string }[];
  /** Tax as a fraction of the discounted subtotal, e.g. 0.11. */
  taxRate?: number;
  /** Promo code → discount as a fraction, e.g. { WELCOME10: 0.1 }. Codes are matched case-insensitively. */
  promoCodes?: Record<string, number>;
  /** ISO 4217 code. */
  currency?: string;
  locale?: string;
  defaultDetails?: Partial<CheckoutDetails>;
  /** Called when quantities change. */
  onItemsChange?: (items: CheckoutLineItem[]) => void;
  className?: string;
}

export function Checkout({
  items: initialItems,
  onPay,
  shippingOptions = DEFAULT_SHIPPING,
  countries = DEFAULT_COUNTRIES,
  taxRate = 0,
  promoCodes = {},
  currency = "USD",
  locale,
  defaultDetails,
  onItemsChange,
  className,
}: CheckoutProps)
```

## Example

```tsx
"use client";

import { Checkout, type CheckoutLineItem } from "@/components/astabyte/checkout";

const ITEMS: CheckoutLineItem[] = [
  { id: "i1", name: "Poppy field print", variant: "50 × 70 cm", price: 68, qty: 1, image: "/lab/art/poppies.webp" },
  { id: "i2", name: "Parasol print", variant: "30 × 40 cm", price: 34, qty: 1, image: "/lab/art/parasol.webp" },
  { id: "i3", name: "Wheat field cards", variant: "Pack of 6", price: 18, qty: 2, image: "/lab/art/wheat.webp" },
];

/** Fake payment: waits a moment, declines any card ending in 0000. */
const pay = ({ details }: { details: { cardNumber: string } }) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (details.cardNumber.endsWith("0000") ? reject(new Error("Your card was declined. Try another card.")) : resolve()), 1400),
  );

export default function CheckoutDemo() {
  return (
    <div className="flex min-h-[420px] w-full flex-col items-center justify-center gap-4 p-4 sm:p-8">
      <div className="w-full max-w-[860px]">
        <Checkout
          items={ITEMS}
          taxRate={0.08}
          promoCodes={{ WELCOME10: 0.1 }}
          defaultDetails={{ email: "rani@studio.dev", name: "Rani Pratama", address: "Jl. Kenanga 12", city: "Bandung", postal: "40115" }}
          onPay={pay}
        />
      </div>
      <p className="text-center text-[12.5px] text-mute">Any 16 digits and a future date work. End the card with 0000 to see a decline. Try the code WELCOME10.</p>
    </div>
  );
}
```
