import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import ProductDetail from "@/features/products/components/product-detail";
import {
  getProductBySlug,
  getProducts,
} from "@/features/products/services/product-service";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  return {
    title: product.name,
    description:
      product.description || `Explore ${product.name} at Sports Catalogue.`,
  };
}

function ProductDetailFallback() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="animate-pulse space-y-8">
        <div className="h-5 w-28 rounded bg-muted" />

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-muted" />

          <div className="space-y-5">
            <div className="h-4 w-24 rounded bg-muted" />
            <div className="h-9 w-3/4 rounded bg-muted" />
            <div className="h-6 w-32 rounded bg-muted" />
            <div className="h-20 rounded bg-muted" />
            <div className="h-12 rounded bg-muted" />
            <div className="h-12 rounded bg-muted" />
          </div>
        </div>
      </div>
    </main>
  );
}

async function ProductPageContent({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const allProducts = await getProducts();

  const relatedProducts = allProducts
    .filter(
      (item) =>
        item.id !== product.id &&
        item.category.slug === product.category.slug,
    )
    .slice(0, 4);

  return (
    <ProductDetail
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductDetailFallback />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}
