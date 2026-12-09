import rawProducts from "@/data/products.json";
import type { Product } from "./types";

// JSON imports are typed loosely (e.g. `category: string`), so we assert the
// shape once here. Everything else in the app works with the typed `Product`.
const products = rawProducts as Product[];

export function getAllProducts(): Product[] {
  return products;
}

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

/** A few other products from the same category, for the "You may also like" section. */
export function getRelatedProducts(product: Product, limit = 3): Product[] {
  return products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, limit);
}
