import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { getHomepageCollections } from "../services/collection-service";
import CollectionCard from "./collection-card";

export default async function CollectionSection() {
  const collections = await getHomepageCollections();

  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="border-t border-border py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Discover your style
            </p>

            <h2
              id="collections-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            >
              Shop by collection
            </h2>

            <p className="mt-3 max-w-xl text-base leading-7 text-muted">
              Explore curated selections of sportswear, footwear and
              equipment for every occasion.
            </p>
          </div>

          <Link
            href="/collections"
            className="inline-flex min-h-11 w-fit items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
          >
            Explore all collections
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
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
            No collections are available yet. Please check back later.
          </p>
        )}
      </div>
    </section>
  );
}
