"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { OrderSummary } from "./OrderSummary";
import { ProductImage } from "./ProductImage";
import { QuantityStepper } from "./QuantityStepper";
import { buttonStyles } from "./styles";

export function CartView() {
  const { items, subtotal, isHydrated, updateQuantity, removeItem } = useCart();

  // Until localStorage has been read we don't know what's in the cart,
  // so avoid flashing "Your cart is empty" for a split second.
  if (!isHydrated) {
    return <p className="text-muted">Loading your cart…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border p-10 text-center">
        <p className="font-medium">Your cart is empty.</p>
        <Link href="/" className={`${buttonStyles.primary} mt-4`}>
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4 p-4">
            <ProductImage
              category={item.category}
              hue={item.hue}
              className="size-20 shrink-0 rounded-lg sm:size-24"
            />
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link href={`/products/${item.slug}`} className="font-semibold hover:underline">
                  {item.name}
                </Link>
                <p className="text-sm text-muted">{formatPrice(item.price)} each</p>
              </div>
              <div className="flex items-center gap-4">
                <QuantityStepper
                  value={item.quantity}
                  itemName={item.name}
                  onChange={(quantity) => updateQuantity(item.id, quantity)}
                />
                <p className="w-20 text-right font-semibold">
                  {formatPrice(item.price * item.quantity)}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name} from cart`}
                  className="rounded-md p-1.5 text-muted hover:bg-border/60 hover:text-danger"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <OrderSummary subtotal={subtotal}>
        <Link href="/checkout" className={`${buttonStyles.primary} w-full`}>
          Proceed to checkout
        </Link>
      </OrderSummary>
    </div>
  );
}
