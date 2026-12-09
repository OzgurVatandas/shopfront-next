"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/types";
import { buttonStyles } from "./styles";

interface AddToCartButtonProps {
  product: Product;
  quantity?: number;
  className?: string;
}

/** Adds a product to the cart and briefly confirms it, visually and for screen readers. */
export function AddToCartButton({ product, quantity = 1, className = "" }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  // Reset the "Added" label after a moment. The cleanup cancels the timer if
  // the user clicks again quickly or the component unmounts.
  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [justAdded]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          addItem(product, quantity);
          setJustAdded(true);
        }}
        aria-label={`Add ${product.name} to cart`}
        className={`${buttonStyles.primary} ${className}`}
      >
        {justAdded ? "Added ✓" : "Add to cart"}
      </button>
      {/* Polite live region: screen readers announce this without moving focus. */}
      <span role="status" className="sr-only">
        {justAdded ? `${product.name} added to cart` : ""}
      </span>
    </>
  );
}
