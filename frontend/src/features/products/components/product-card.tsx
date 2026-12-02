import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { Product } from "../types/product";

type ProductCardProps = {
  product: Product;
};

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

export default function ProductCard({ product }: ProductCardProps) {
  const primaryImage = product.images[0];

  return (
    <article className="group min-w-0">
      <Link
        href={`/products/${product.slug}`}
        className="block"
        aria-label={`View ${product.name}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText || product.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-5 text-center text-sm text-muted">
              Product image coming soon
            </div>
          )}

          {product.featured && (
            <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              Featured
            </span>
          )}

          <span className="absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-surface text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            <ArrowUpRight size={19} aria-hidden="true" />
          </span>
        </div>

        <div className="pt-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">
            {product.brand?.name ?? product.category.name}
          </p>

          <h2 className="mt-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary sm:text-base">
            {product.name}
          </h2>

          <p className="mt-2 text-sm font-bold text-foreground">
            {currencyFormatter.format(product.price)}
          </p>
        </div>
      </Link>
    </article>
  );
}
