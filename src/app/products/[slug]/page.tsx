import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/ProductGrid";
import { ProductImage } from "@/components/ProductImage";
import { ProductPurchase } from "@/components/ProductPurchase";
import { Rating } from "@/components/Rating";
import { getAllProducts, getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { capitalize, formatPrice } from "@/lib/format";

// Static export: every product page is generated at build time from this list.
// Any slug not returned here becomes a 404 instead of being rendered on demand.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return product ? { title: product.name, description: product.description } : {};
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const related = getRelatedProducts(product);

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-foreground hover:underline">
              Shop
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              href={`/?category=${product.category}`}
              className="hover:text-foreground hover:underline"
            >
              {capitalize(product.category)}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            {product.name}
          </li>
        </ol>
      </nav>

      <article className="grid gap-8 md:grid-cols-2 md:gap-12">
        <ProductImage
          category={product.category}
          hue={product.hue}
          className="aspect-square rounded-2xl"
        />
        <div className="flex flex-col gap-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
            <div className="mt-2">
              <Rating value={product.rating} />
            </div>
          </div>
          <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
          <p className="text-muted">{product.description}</p>
          <ul className="list-inside list-disc space-y-1 text-sm">
            {product.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <ProductPurchase product={product} />
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="mt-16">
          <h2 id="related-heading" className="mb-6 text-xl font-bold">
            You may also like
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
