"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";

import type { Product } from "../types/product";
import ProductCard from "./product-card";

type ProductDetailProps = {
  product: Product;
  relatedProducts: Product[];
};

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0,
});

export default function ProductDetail({
  product,
  relatedProducts,
}: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    product.variants[0]?.id ?? null,
  );

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    null;

  const selectedPrice = selectedVariant?.price ?? product.price;
  const formattedPrice = currencyFormatter.format(selectedPrice);

  const selectedImage = product.images[activeImageIndex];
  const stockQuantity = selectedVariant?.stockQuantity ?? null;
  const isOutOfStock = stockQuantity === 0;
  const maximumQuantity =
    stockQuantity !== null && stockQuantity > 0
      ? stockQuantity
      : Number.POSITIVE_INFINITY;

  const variantDescription = selectedVariant
    ? [
        selectedVariant.size ? `Size: ${selectedVariant.size}` : "",
        selectedVariant.color ? `Colour: ${selectedVariant.color}` : "",
        selectedVariant.sku ? `SKU: ${selectedVariant.sku}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "No specific variant selected";

  const whatsappMessage = encodeURIComponent(
    [
      "Hello, I am interested in ordering:",
      "",
      `Product: ${product.name}`,
      `Category: ${product.category.name}`,
      `Brand: ${product.brand?.name ?? "Not specified"}`,
      variantDescription,
      `Quantity: ${quantity}`,
      `Unit price: ${formattedPrice}`,
      `Estimated total: ${currencyFormatter.format(selectedPrice * quantity)}`,
      "",
      "Please confirm availability and ordering details.",
    ].join("\n"),
  );

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  const canOrderSelectedVariant =
    Boolean(WHATSAPP_NUMBER) &&
    !isOutOfStock &&
    (product.variants.length === 0 || Boolean(selectedVariant));

  function increaseQuantity() {
    setQuantity((current) => Math.min(current + 1, maximumQuantity));
  }

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  function selectVariant(value: string) {
    const nextId = value ? Number(value) : null;
    setSelectedVariantId(nextId);
    setQuantity(1);
  }

  return (
    <main>
      <section className="py-8 sm:py-12 lg:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <Link
            href="/products"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Back to products
          </Link>

          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
                {selectedImage ? (
                  <Image
                    src={selectedImage.url}
                    alt={selectedImage.altText || product.name}
                    fill
                    priority
                    unoptimized
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-5 text-center text-sm text-muted">
                    Product images coming soon
                  </div>
                )}

                {product.featured && (
                  <span className="absolute left-5 top-5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">
                    Featured product
                  </span>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {product.images.map((image, index) => (
                    <button
                      key={image.id}
                      type="button"
                      onClick={() => setActiveImageIndex(index)}
                      aria-label={`View product image ${index + 1}`}
                      aria-pressed={activeImageIndex === index}
                      className={`relative aspect-square overflow-hidden rounded-lg border-2 bg-surface ${
                        activeImageIndex === index
                          ? "border-primary"
                          : "border-transparent"
                      }`}
                    >
                      <Image
                        src={image.url}
                        alt={image.altText || `${product.name} image ${index + 1}`}
                        fill
                        unoptimized
                        sizes="100px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                {product.category.name}
              </p>

              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {product.name}
              </h1>

              {product.brand && (
                <p className="mt-3 text-sm text-muted">
                  Brand: {product.brand.name}
                </p>
              )}

              {product.sku && (
                <p className="mt-2 text-xs text-muted">
                  Product SKU: {product.sku}
                </p>
              )}

              <p className="mt-6 text-2xl font-bold">
                {formattedPrice}
              </p>

              <div className="my-8 border-t border-border" />

              <h2 className="text-base font-semibold">
                Product information
              </h2>

              <p className="mt-3 whitespace-pre-line leading-7 text-muted">
                {product.description ||
                  "Contact us for more information about this product."}
              </p>

              {product.variants.length > 0 && (
                <div className="mt-8">
                  <label
                    htmlFor="product-variant"
                    className="text-sm font-semibold"
                  >
                    Select size and colour
                  </label>

                  <select
                    id="product-variant"
                    value={selectedVariantId ?? ""}
                    onChange={(event) => selectVariant(event.target.value)}
                    className="mt-3 h-12 w-full rounded-lg border border-border bg-surface px-3 text-sm text-foreground outline-none focus:border-primary"
                  >
                    <option value="">Choose an option</option>
                    {product.variants.map((variant) => (
                      <option key={variant.id} value={variant.id}>
                        {[
                          variant.size,
                          variant.color,
                          variant.sku ? `(${variant.sku})` : "",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </option>
                    ))}
                  </select>

                  {selectedVariant && (
                    <p className="mt-2 text-sm text-muted">
                      {stockQuantity === null
                        ? "Stock availability to be confirmed"
                        : stockQuantity > 0
                          ? `${stockQuantity} available`
                          : "Currently out of stock"}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-8">
                <label className="text-sm font-semibold">Quantity</label>

                <div className="mt-3 flex h-12 w-36 items-center justify-between rounded-lg border border-border bg-surface">
                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-full w-11 items-center justify-center text-muted transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus size={17} />
                  </button>

                  <span
                    className="text-sm font-semibold tabular-nums"
                    aria-live="polite"
                  >
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={quantity >= maximumQuantity}
                    aria-label="Increase quantity"
                    className="flex h-full w-11 items-center justify-center text-muted transition-colors hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={17} />
                  </button>
                </div>
              </div>

              {isOutOfStock && (
                <p className="mt-4 text-sm font-medium text-muted">
                  This option is currently out of stock.
                </p>
              )}

              <a
                href={canOrderSelectedVariant ? whatsappUrl : undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!canOrderSelectedVariant}
                onClick={(event) => {
                  if (!canOrderSelectedVariant) {
                    event.preventDefault();
                  }
                }}
                className={`mt-8 flex min-h-14 items-center justify-center gap-3 rounded-xl px-6 text-sm font-semibold transition-all ${
                  canOrderSelectedVariant
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20"
                    : "cursor-not-allowed bg-muted/20 text-muted"
                }`}
              >
                <ShoppingBag size={19} aria-hidden="true" />
                {!WHATSAPP_NUMBER
                  ? "WhatsApp ordering coming soon"
                  : isOutOfStock
                    ? "Currently out of stock"
                    : product.variants.length > 0 && !selectedVariant
                      ? "Select an option to continue"
                      : "Order via WhatsApp"}
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>

              <p className="mt-4 text-center text-xs leading-5 text-muted">
                Contact us to confirm product availability and ordering details.
              </p>
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="border-t border-border py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                  You may also like
                </p>

                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  Related products
                </h2>
              </div>

              <Link
                href="/products"
                className="hidden items-center gap-2 text-sm font-semibold text-primary hover:underline sm:inline-flex"
              >
                View all
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
              {relatedProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
