import type { Metadata } from "next";

import CollectionCard from "@/features/collections/components/collection-card";
import { getCollections } from "@/features/collections/services/collection-service";

export const metadata: Metadata = {
  title: "Shop Collections",
  description: "Explore curated collections at Sports Catalogue.",
};

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <main>
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mb-10 max-w-2xl sm:mb-12">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Discover your style
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Shop by collection
            </h1>

            <p className="mt-4 text-base leading-7 text-muted">
              Explore curated selections of sportswear, footwear and
              equipment for every occasion.
            </p>
          </div>

          {collections.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
              {collections.map((collection) => (
                <CollectionCard
                  key={collection.id}
                  collection={collection}
                />
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted">
              No collections are available yet.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
