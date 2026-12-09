import { CATEGORIES, type Category, type Product } from "./types";

export const SORT_OPTIONS = {
  featured: "Featured",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  rating: "Top rated",
  name: "Name: A–Z",
} as const;

export type SortOption = keyof typeof SORT_OPTIONS;

export interface CatalogFilters {
  category: Category | null;
  /** Bounds in whole dollars, as typed by the user. */
  minPrice: number | null;
  maxPrice: number | null;
  sort: SortOption;
}

/** Minimal interface so this works with both URLSearchParams and Next's ReadonlyURLSearchParams. */
interface SearchParamsLike {
  get(name: string): string | null;
}

function parsePrice(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

function isCategory(value: string | null): value is Category {
  return CATEGORIES.includes(value as Category);
}

function isSortOption(value: string | null): value is SortOption {
  return value !== null && value in SORT_OPTIONS;
}

/**
 * Reads filters from the URL. The URL is the single source of truth, so
 * filtered views can be bookmarked, shared and navigated with back/forward.
 * Invalid values are ignored rather than throwing.
 */
export function parseFilters(params: SearchParamsLike): CatalogFilters {
  const category = params.get("category");
  const sort = params.get("sort");
  return {
    category: isCategory(category) ? category : null,
    minPrice: parsePrice(params.get("min")),
    maxPrice: parsePrice(params.get("max")),
    sort: isSortOption(sort) ? sort : "featured",
  };
}

/** The inverse of parseFilters: only non-default values end up in the URL. */
export function filtersToSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice !== null) params.set("min", String(filters.minPrice));
  if (filters.maxPrice !== null) params.set("max", String(filters.maxPrice));
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  return params;
}

const comparators: Record<SortOption, ((a: Product, b: Product) => number) | null> = {
  featured: null, // keep catalog order
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  name: (a, b) => a.name.localeCompare(b.name),
};

export function applyFilters(products: Product[], filters: CatalogFilters): Product[] {
  const { category, minPrice, maxPrice, sort } = filters;

  const result = products.filter((product) => {
    const dollars = product.price / 100;
    if (category && product.category !== category) return false;
    if (minPrice !== null && dollars < minPrice) return false;
    if (maxPrice !== null && dollars > maxPrice) return false;
    return true;
  });

  const compare = comparators[sort];
  // filter() already returned a new array, so sorting in place is safe.
  return compare ? result.sort(compare) : result;
}
