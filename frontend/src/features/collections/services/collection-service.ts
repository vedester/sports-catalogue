/**
 * COLLECTION SERVICE
 *
 * Fetches public collections from the Django REST API and transforms
 * API responses into normalized frontend collection objects.
 *
 * This service is server-only and should be called from Server Components.
 */

import "server-only";

import { getApiImageUrl } from "@/lib/images";

import type {
  Collection,
  CollectionApi,
} from "../types/collection";

/* -------------------- CONFIGURATION -------------------- */

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const COLLECTIONS_ENDPOINT = `${DJANGO_API_URL}/api/v1/collections/`;

/* -------------------- TRANSFORMATION -------------------- */

/**
 * Converts a raw Django collection into the frontend collection model.
 */
function mapCollection(collection: CollectionApi): Collection {
  return {
    id: collection.id,
    name: collection.name,
    slug: collection.slug,
    description: collection.description,
    image: collection.image
      ? getApiImageUrl(collection.image)
      : null,
    showOnHomepage: collection.show_on_homepage,
    sortOrder: collection.sort_order,
    productCount: collection.product_count,
  };
}

/* -------------------- API REQUESTS -------------------- */

/**
 * Fetches all active public collections.
 *
 * Django's public endpoint already excludes inactive collections.
 */
export async function getCollections(): Promise<Collection[]> {
  const response = await fetch(COLLECTIONS_ENDPOINT, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch collections: ${response.status} ${response.statusText}`,
    );
  }

  const collections: CollectionApi[] = await response.json();

  return collections.map(mapCollection);
}

/**
 * Fetches collections configured to appear on the homepage.
 */
export async function getHomepageCollections(): Promise<Collection[]> {
  const collections = await getCollections();

  return collections
    .filter((collection) => collection.showOnHomepage)
    .sort(
      (first, second) =>
        first.sortOrder - second.sortOrder ||
        first.name.localeCompare(second.name),
    );
}

/**
 * Fetches one active collection using its slug.
 *
 * Returns null when Django responds with HTTP 404.
 */
export async function getCollectionBySlug(
  slug: string,
): Promise<Collection | null> {
  const response = await fetch(
    `${COLLECTIONS_ENDPOINT}${encodeURIComponent(slug)}/`,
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
      `Failed to fetch collection "${slug}": ${response.status} ${response.statusText}`,
    );
  }

  const collection: CollectionApi = await response.json();

  return mapCollection(collection);
}
