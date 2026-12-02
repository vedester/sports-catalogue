
// src/app/(store)/products/page.tsx

import type { Metadata } from "next";
import { Suspense } from "react";

import ProductCatalogue from "@/features/products/components/product-catalogue";
import { getCategories } from "@/features/categories/services/category-service";
import {
  getBrands,
  getProducts,
} from "@/features/products/services/product-service";

export const metadata: Metadata = {
  title: "Shop All Products",
  description:
    "Explore sports apparel, footwear and equipment at Sports Catalogue.",
};

function ProductsPageFallback() {
  return (
    <main>
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-10">
            <div className="h-4 w-36 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-10 w-64 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded bg-muted" />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
            <div className="h-12 animate-pulse rounded-lg bg-muted" />
            <div className="h-12 animate-pulse rounded-lg bg-muted" />
            <div className="h-12 animate-pulse rounded-lg bg-muted" />
          </div>

          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index}>
                <div className="aspect-[3/4] animate-pulse rounded-xl bg-muted" />
                <div className="mt-4 h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

async function ProductsPageContent() {
  const [products, categories, brands] = await Promise.all([
    getProducts(),
    getCategories(),
    getBrands(),
  ]);

  return (
    <main>
      <ProductCatalogue
        products={products}
        categories={categories}
        brands={brands}
      />
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsPageFallback />}>
      <ProductsPageContent />
    </Suspense>
  );
}
