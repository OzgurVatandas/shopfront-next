export const CATEGORIES = [
  "apparel",
  "electronics",
  "home",
  "accessories",
  "outdoors",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: Category;
  /** Price in cents. Integers avoid floating point rounding errors in totals. */
  price: number;
  /** Average review score, 0–5. */
  rating: number;
  /** Hue (0–360) used to draw the generated placeholder image. */
  hue: number;
  features: string[];
}
