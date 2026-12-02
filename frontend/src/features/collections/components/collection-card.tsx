import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Collection } from "../types/collection";

type CollectionCardProps = {
  collection: Collection;
};

export default function CollectionCard({
  collection,
}: CollectionCardProps) {
  return (
    <Link
      href={`/collections/${collection.slug}`}
      aria-label={`Explore ${collection.name}`}
      className="group relative block overflow-hidden rounded-xl bg-surface"
    >
      <div className="relative aspect-[4/5] overflow-hidden">
        {collection.image ? (
          <Image
            src={collection.image}
            alt={collection.name}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-zinc-800 to-zinc-950 text-white">
            <span className="px-5 text-center text-lg font-semibold">
              {collection.name}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white sm:p-5">
          <div>
            <h2 className="text-lg font-bold leading-tight sm:text-xl">
              {collection.name}
            </h2>

            {collection.description && (
              <p className="mt-2 line-clamp-2 max-w-xs text-sm leading-5 text-white/80">
                {collection.description}
              </p>
            )}

            <p className="mt-3 text-xs font-medium text-white/70">
              {collection.productCount}{" "}
              {collection.productCount === 1 ? "product" : "products"}
            </p>
          </div>

          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/50 transition-all duration-300 group-hover:border-primary group-hover:bg-primary">
            <ArrowUpRight size={18} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
