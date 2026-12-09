import Link from "next/link";
import { capitalize, formatPrice } from "@/lib/format";
import type { Product } from "@/lib/types";
import { AddToCartButton } from "./AddToCartButton";
import { ProductImage } from "./ProductImage";
import { Rating } from "./Rating";

export function ProductCard({ product }: { product: Product }) {
  return (
    // The whole card is clickable through a "stretched link" (the ::after on
    // the title link covers the card), while the Add to cart button sits above
    // it and stays a separate, focusable control.
    <article className="relative flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface transition-shadow hover:shadow-lg has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-accent">
      <ProductImage category={product.category} hue={product.hue} className="aspect-square" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium tracking-wide text-muted uppercase">
          {capitalize(product.category)}
        </p>
        <h3 className="font-semibold">
          <Link
            href={`/products/${product.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none"
          >
            {product.name}
          </Link>
        </h3>
        <Rating value={product.rating} />
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="text-lg font-bold">{formatPrice(product.price)}</p>
          <AddToCartButton product={product} className="relative z-10 px-3 py-2" />
        </div>
      </div>
    </article>
  );
}
