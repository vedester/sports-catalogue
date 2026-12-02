import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import ProductCard from "@/features/products/components/product-card";
import {
  getProducts,
} from "@/features/products/services/product-service";
import {
  getCollectionBySlug,
} from "@/features/collections/services/collection-service";

export const instant = false;

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  return {
    title: collection.name,
    description:
      collection.description ||
      `Explore products in the ${collection.name} collection.`,
  };
}

export default async function CollectionDetailPage({
  params,
}: CollectionPageProps) {
  const { slug } = await params;

  const collection = await getCollectionBySlug(slug);

  if (!collection) {
    notFound();
  }

  const products = await getProducts({
    collection: collection.slug,
  });

  return (
    <main>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-12">
        <Link
          href="/collections"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
        >
          <ArrowLeft size={17} aria-hidden="true" />
          All collections
        </Link>

        <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Explore collection
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              {collection.name}
            </h1>

            {collection.description && (
              <p className="mt-5 max-w-xl text-base leading-8 text-muted">
                {collection.description}
              </p>
            )}

            <p className="mt-5 text-sm font-medium text-muted">
              {products.length}{" "}
              {products.length === 1 ? "product" : "products"}
            </p>
          </div>

          {collection.image && (
            <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-surface">
              <Image
                src={collection.image}
                alt={collection.name}
                fill
                unoptimized
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover"
                priority
              />
            </div>
          )}
        </div>
      </section>

      <section className="border-t border-border bg-surface py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight">
              Products in this collection
            </h2>

            <p className="mt-2 text-sm text-muted">
              Browse the products selected for {collection.name}.
            </p>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-background px-5 py-14 text-center">
              <h3 className="text-lg font-semibold">
                Products coming soon
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
                We haven&apos;t added products to this collection yet.
                Please explore our other collections or browse the full shop.
              </p>

              <Link
                href="/products"
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Explore all products
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
