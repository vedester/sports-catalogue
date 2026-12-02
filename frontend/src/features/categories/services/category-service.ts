
import "server-only";

import { getApiImageUrl } from "@/lib/images";

import type { CategoryApi, Category } from "../types/category";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

/**
 * Fetch categories from the Django REST API.
 */
export async function getCategories(): Promise<Category[]> {
  const response = await fetch(
    `${DJANGO_API_URL}/api/v1/categories/`,
    {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    },
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch categories: ${response.status} ${response.statusText}`,
    );
  }

  const categories: CategoryApi[] = await response.json();

  return categories
    .filter((category) => category.is_active)
    .map((category) => ({
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image
        ? getApiImageUrl(category.image)
        : getCategoryImage(category.slug),
    }));
}

/**
 * Provides a local fallback when a category has no uploaded image.
 */
function getCategoryImage(slug: string): string {
  const images: Record<string, string> = {
    "mens-kits": "/images/categories/mens-kits.jpg",
    "womens-kits": "/images/categories/womens-kits.jpg",
    "kids-kits": "/images/categories/kids-kits.jpg",
    "sports-footwear": "/images/categories/sports-footwear.jpg",
  };

  return images[slug] ?? "/images/categories/mens-kits.jpg";
}
