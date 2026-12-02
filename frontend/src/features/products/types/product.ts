
/**
 * PRODUCT TYPES
 *
 * Defines the raw product structures returned by Django REST Framework
 * and the normalized product structures consumed by frontend components.
 */

/* -------------------- API RESPONSE TYPES -------------------- */

export type BrandApi = {
  id: number;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
  created_at: string;
};

export type ProductVariantApi = {
  id: number;
  product: number;
  sku: string;
  size: string;
  color: string;
  price: string | number | null;
  created_at: string;
  stock_quantity: number | null;
};

export type ProductImageApi = {
  id: number;
  image: string;
  alt_text: string;
  is_primary: boolean;
  created_at: string;
};

export type ProductApi = {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  description: string;
  category: {
    id: number;
    name: string;
    slug: string;
    description: string;
    is_active: boolean;
    created_at: string;
  };
  brand: BrandApi | null;
  variants: ProductVariantApi[];
  images: ProductImageApi[];
  price: string | number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

/* -------------------- FRONTEND TYPES -------------------- */

export type ProductBrand = {
  name: string;
  slug: string;
};

export type ProductImage = {
  id: number;
  url: string;
  altText: string;
  isPrimary: boolean;
};

export type ProductVariant = {
  id: number;
  sku: string;
  size: string;
  color: string;
  price: number | null;
  stockQuantity: number | null;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  description: string;
  category: {
    name: string;
    slug: string;
  };
  brand: ProductBrand | null;
  price: number;
  images: ProductImage[];
  image: string;
  variants: ProductVariant[];
  featured: boolean;
  availability: "in-stock" | "out-of-stock" | "unknown";
};
