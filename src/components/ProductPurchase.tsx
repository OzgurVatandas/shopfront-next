"use client";

import { useState } from "react";
import { MAX_QUANTITY } from "@/context/cart-reducer";
import type { Product } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";
import { inputStyles, labelStyles } from "./styles";

/** Quantity picker + add button on the product detail page. */
export function ProductPurchase({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div>
        <label htmlFor="quantity" className={labelStyles}>
          Quantity
        </label>
        <select
          id="quantity"
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
          className={`${inputStyles} w-24`}
        >
          {Array.from({ length: MAX_QUANTITY }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <AddToCartButton product={product} quantity={quantity} className="px-6" />
    </div>
  );
}
