// frontend/src/app/%28store%29/categories/%5Bslug%5D/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";

import ProductCard from "@/features/products/components/product-card";
import { getProducts } from "@/features/products/services/product-service";
import { getCategories } from "@/features/categories/services/category-service";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);

  if (!category) {
    return { title: "Category Not Found" };
  }

  return {
    title: category.name,
    description: category.description,
  };
}

function CategoryPageFallback() {
  return (
    <main>
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="animate-pulse">
            <div className="h-4 w-32 rounded bg-surface" />
            <div className="mt-8 h-10 max-w-sm rounded bg-surface" />
            <div className="mt-4 h-5 max-w-lg rounded bg-surface" />
            <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[3/4] rounded-xl bg-surface"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

async function CategoryPageContent({
  params,
}: CategoryPageProps) {
  const { slug } = await params;

  const [categories, categoryProducts] = await Promise.all([
    getCategories(),
    getProducts({ category: slug }),
  ]);

  const category = categories.find((item) => item.slug === slug);

  if (!category) {
    notFound();
  }

  return (
    <main>
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Link
            href="/categories"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            All categories
          </Link>

          <div className="mb-10 max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Explore our collection
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {category.name}
            </h1>

            <p className="mt-4 leading-7 text-muted">
              {category.description}
            </p>
          </div>

          <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
            <p className="text-sm text-muted" aria-live="polite">
              Showing {categoryProducts.length}{" "}
              {categoryProducts.length === 1 ? "product" : "products"}
            </p>
          </div>

          {categoryProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-5 lg:grid-cols-3 lg:gap-x-6 xl:grid-cols-4">
              {categoryProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-surface px-5 py-16 text-center">
              <h2 className="text-lg font-semibold">
                No products available yet
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted">
                We&apos;re working on adding products to this category.
                Please check back later.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Browse all products
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function CategoryPage({
  params,
}: CategoryPageProps) {
  return (
    <Suspense fallback={<CategoryPageFallback />}>
      <CategoryPageContent params={params} />
    </Suspense>
  );
}
