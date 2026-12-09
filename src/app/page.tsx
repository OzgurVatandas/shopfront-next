import { Suspense } from "react";
import { ProductCatalog } from "@/components/ProductCatalog";
import { ProductGrid } from "@/components/ProductGrid";
import { getAllProducts } from "@/lib/catalog";

export default function HomePage() {
  return (
    <>
      <section className="mb-10 rounded-2xl border border-border bg-surface px-6 py-10 sm:px-10">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Well-made everyday goods</h1>
        <p className="mt-3 max-w-xl text-muted">
          A small, carefully chosen collection of apparel, home and outdoor essentials.
          Free shipping on orders over $100.
        </p>
      </section>

      {/*
        ProductCatalog reads the URL query (useSearchParams). In a static export
        the query only exists in the browser, so it must sit inside a Suspense
        boundary. The fallback is what gets pre-rendered into the HTML, so we
        render the full, unfiltered grid there: the page has real content
        before JavaScript loads.
      */}
      <Suspense fallback={<ProductGrid products={getAllProducts()} />}>
        <ProductCatalog />
      </Suspense>
    </>
  );
}
