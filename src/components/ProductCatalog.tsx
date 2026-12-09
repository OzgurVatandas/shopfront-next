"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { getAllProducts } from "@/lib/catalog";
import {
  applyFilters,
  filtersToSearchParams,
  parseFilters,
  SORT_OPTIONS,
  type CatalogFilters,
  type SortOption,
} from "@/lib/filters";
import { capitalize } from "@/lib/format";
import { CATEGORIES, type Category } from "@/lib/types";
import { ProductGrid } from "./ProductGrid";
import { buttonStyles, inputStyles, labelStyles } from "./styles";

export function ProductCatalog() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL is the single source of truth for filters; there is no useState here.
  const filters = parseFilters(searchParams);
  // Filtering 20 items is cheap, so we simply recompute on each render.
  const products = applyFilters(getAllProducts(), filters);

  function updateFilters(changes: Partial<CatalogFilters>) {
    const query = filtersToSearchParams({ ...filters, ...changes }).toString();
    // push (not replace) so the browser back button undoes a filter change.
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function handlePriceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const toNumber = (value: FormDataEntryValue | null) =>
      value === null || value === "" ? null : Number(value);
    let minPrice = toNumber(data.get("min"));
    let maxPrice = toNumber(data.get("max"));
    // Be forgiving if the user typed the bounds the wrong way round.
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      [minPrice, maxPrice] = [maxPrice, minPrice];
    }
    updateFilters({ minPrice, maxPrice });
  }

  const hasActiveFilters =
    filters.category !== null || filters.minPrice !== null || filters.maxPrice !== null;

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside aria-label="Filters" className="flex flex-col gap-6">
        <fieldset>
          <legend className={labelStyles}>Category</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[null, ...CATEGORIES].map((category: Category | null) => (
              <label key={category ?? "all"} className="cursor-pointer">
                {/* A real radio input keeps native keyboard behaviour (arrow keys). */}
                <input
                  type="radio"
                  name="category"
                  className="peer sr-only"
                  checked={filters.category === category}
                  onChange={() => updateFilters({ category })}
                />
                <span className="block rounded-full border border-border px-3 py-1.5 text-sm peer-checked:border-accent peer-checked:bg-accent peer-checked:text-accent-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                  {category ? capitalize(category) : "All"}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/*
          Price inputs are uncontrolled and applied on submit, so we don't push a
          new URL on every keystroke. The `key` resets them when the URL changes
          from elsewhere (e.g. "Clear filters" or the back button).
        */}
        <form
          key={`${filters.minPrice}-${filters.maxPrice}`}
          onSubmit={handlePriceSubmit}
          aria-labelledby="price-heading"
        >
          <p id="price-heading" className={labelStyles}>
            Price (USD)
          </p>
          <div className="mt-2 flex items-end gap-2">
            <div className="flex-1">
              <label htmlFor="min-price" className="text-xs text-muted">
                Min
              </label>
              <input
                id="min-price"
                name="min"
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="0"
                defaultValue={filters.minPrice ?? ""}
                className={inputStyles}
              />
            </div>
            <div className="flex-1">
              <label htmlFor="max-price" className="text-xs text-muted">
                Max
              </label>
              <input
                id="max-price"
                name="max"
                type="number"
                min={0}
                inputMode="numeric"
                placeholder="Any"
                defaultValue={filters.maxPrice ?? ""}
                className={inputStyles}
              />
            </div>
          </div>
          <button type="submit" className={`${buttonStyles.secondary} mt-2 w-full`}>
            Apply price
          </button>
        </form>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => updateFilters({ category: null, minPrice: null, maxPrice: null })}
            className={buttonStyles.ghost}
          >
            Clear filters
          </button>
        )}
      </aside>

      <section aria-labelledby="results-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="results-heading" className="sr-only">
            Products
          </h2>
          {/* role="status" makes screen readers announce the new count after filtering. */}
          <p role="status" className="text-sm text-muted">
            {products.length === 1 ? "1 product" : `${products.length} products`}
          </p>
          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-sm text-muted">
              Sort by
            </label>
            <select
              id="sort"
              value={filters.sort}
              onChange={(event) => updateFilters({ sort: event.target.value as SortOption })}
              className={`${inputStyles} w-auto`}
            >
              {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <div className="rounded-xl border border-dashed border-border p-10 text-center">
            <p className="font-medium">No products match these filters.</p>
            <button
              type="button"
              onClick={() => updateFilters({ category: null, minPrice: null, maxPrice: null })}
              className={`${buttonStyles.secondary} mt-4`}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
