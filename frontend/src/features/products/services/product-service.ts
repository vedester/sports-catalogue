
/**
 * PRODUCT SERVICE
 *
 * Fetches products from the Django REST API and transforms API responses
 * into normalized frontend product objects.
 *
 * This service is server-only and should be called from Server Components
 * or other server-side code.
 */

import "server-only";

import type {
  Product,
  ProductApi,
  ProductImage,
} from "../types/product";

/* -------------------- CONFIGURATION -------------------- */

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const PRODUCTS_ENDPOINT = `${DJANGO_API_URL}/api/v1/products/`;

const FALLBACK_PRODUCT_IMAGE = "/images/products/product-placeholder.jpg";

/* -------------------- API QUERY TYPES -------------------- */

export type GetProductsParams = {
  search?: string;
  category?: string;
  brand?: string;
  featured?: boolean;
  collection?: string;
};

/* -------------------- IMAGE UTILITIES -------------------- */

/**
 * Converts a Django image path into a usable image URL.
 *
 * Absolute URLs are preserved. Relative paths are resolved against
 * the Django server address.
 */
function resolveImageUrl(imagePath: string): string {
  if (!imagePath) {
    return FALLBACK_PRODUCT_IMAGE;
  }

  try {
    return new URL(imagePath, `${DJANGO_API_URL}/`).toString();
  } catch {
    return FALLBACK_PRODUCT_IMAGE;
  }
}

/**
 * Converts Django product images into frontend image objects.
 * Primary images are placed first.
 */
function mapProductImages(
  images: ProductApi["images"],
): ProductImage[] {
  return [...images]
    .sort(
      (first, second) =>
        Number(second.is_primary) - Number(first.is_primary),
    )
    .map((image) => ({
      id: image.id,
      url: resolveImageUrl(image.image),
      altText: image.alt_text,
      isPrimary: image.is_primary,
    }));
}

/* -------------------- PRODUCT TRANSFORMATION -------------------- */

/**
 * Converts a raw Django product into the frontend product model.
 */
function mapProduct(product: ProductApi): Product {
  const images = mapProductImages(product.images);

  const variants = product.variants.map((variant) => ({
    id: variant.id,
    sku: variant.sku,
    size: variant.size,
    color: variant.color,
    price:
      variant.price === null
        ? null
        : Number(variant.price),
    stockQuantity: variant.stock_quantity,
  }));

  const hasStockInformation = variants.some(
    (variant) => variant.stockQuantity !== null,
  );

  const hasAvailableVariant = variants.some(
    (variant) =>
      variant.stockQuantity !== null &&
      variant.stockQuantity > 0,
  );

  const availability: Product["availability"] =
    !hasStockInformation
      ? "unknown"
      : hasAvailableVariant
        ? "in-stock"
        : "out-of-stock";

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    description: product.description,
    category: {
      name: product.category.name,
      slug: product.category.slug,
    },
    brand: product.brand
      ? {
          name: product.brand.name,
          slug: product.brand.slug,
        }
      : null,
    price: Number(product.price),
    images,
    image: images[0]?.url ?? FALLBACK_PRODUCT_IMAGE,
    variants,
    featured: product.is_featured,
    availability,
  };
}

/* -------------------- API REQUESTS -------------------- */

/**
 * Fetches published products.
 *
 * Supported Django query parameters:
 * - search
 * - category
 * - brand
 * - featured
 */
export async function getProducts(
  params: GetProductsParams = {},
): Promise<Product[]> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }

  if (params.category) {
    searchParams.set("category", params.category);
  }

  if (params.brand) {
    searchParams.set("brand", params.brand);
  }

  if (params.collection) {
    searchParams.set("collection", params.collection);
  }

  if (params.featured !== undefined) {
    searchParams.set("featured", String(params.featured));
  }

  const queryString = searchParams.toString();

  const url = queryString
    ? `${PRODUCTS_ENDPOINT}?${queryString}`
    : PRODUCTS_ENDPOINT;

  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch products: ${response.status} ${response.statusText}`,
    );
  }

  const products: ProductApi[] = await response.json();

  return products.map(mapProduct);
}

/**
 * Fetches one published product using its slug.
 *
 * Returns null when Django responds with HTTP 404.
 */
export async function getProductBySlug(
  slug: string,
): Promise<Product | null> {
  const response = await fetch(
    `${PRODUCTS_ENDPOINT}${encodeURIComponent(slug)}/`,
    {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Failed to fetch product "${slug}": ${response.status} ${response.statusText}`,
    );
  }

  const product: ProductApi = await response.json();

  return mapProduct(product);
}

/**
 * Fetches products marked as featured in Django Admin.
 */
export async function getFeaturedProducts(): Promise<Product[]> {
  return getProducts({ featured: true });
}

/**
 * Fetches active brands available in the public catalogue.
 */
export async function getBrands(): Promise<
  import("../types/product").ProductBrand[]
> {
  const response = await fetch(`${DJANGO_API_URL}/api/v1/brands/`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch brands: ${response.status} ${response.statusText}`,
    );
  }

  const brands: import("../types/product").BrandApi[] =
    await response.json();

  return brands.map((brand) => ({
    name: brand.name,
    slug: brand.slug,
  }));
}
