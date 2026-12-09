import { tee, lamp } from "@/test/fixtures";
import { applyFilters, filtersToSearchParams, parseFilters, type CatalogFilters } from "../filters";

const defaults: CatalogFilters = { category: null, minPrice: null, maxPrice: null, sort: "featured" };

describe("parseFilters", () => {
  it("returns defaults for an empty query", () => {
    expect(parseFilters(new URLSearchParams())).toEqual(defaults);
  });

  it("reads valid values", () => {
    const params = new URLSearchParams("category=home&min=10&max=90&sort=price-desc");
    expect(parseFilters(params)).toEqual({
      category: "home",
      minPrice: 10,
      maxPrice: 90,
      sort: "price-desc",
    });
  });

  it("ignores invalid values instead of throwing", () => {
    const params = new URLSearchParams("category=spaceships&min=abc&max=-5&sort=random");
    expect(parseFilters(params)).toEqual(defaults);
  });
});

describe("filtersToSearchParams", () => {
  it("round-trips through parseFilters and omits defaults", () => {
    const filters: CatalogFilters = { ...defaults, category: "apparel", maxPrice: 50 };
    const params = filtersToSearchParams(filters);
    expect(params.toString()).toBe("category=apparel&max=50");
    expect(parseFilters(params)).toEqual(filters);
  });
});

describe("applyFilters", () => {
  const products = [lamp, tee]; // $80, $25

  it("filters by category", () => {
    expect(applyFilters(products, { ...defaults, category: "apparel" })).toEqual([tee]);
  });

  it("filters by price range in dollars (inclusive)", () => {
    expect(applyFilters(products, { ...defaults, minPrice: 25, maxPrice: 79 })).toEqual([tee]);
  });

  it("sorts by price ascending without mutating the input", () => {
    const result = applyFilters(products, { ...defaults, sort: "price-asc" });
    expect(result).toEqual([tee, lamp]);
    expect(products).toEqual([lamp, tee]);
  });

  it("sorts by name", () => {
    expect(applyFilters(products, { ...defaults, sort: "name" })).toEqual([lamp, tee]);
  });
});
