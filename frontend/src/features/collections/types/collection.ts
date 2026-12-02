/**
 * COLLECTION TYPES
 *
 * Defines the raw collection structures returned by Django REST Framework
 * and the normalized collection structures used by frontend components.
 */

export type CollectionApi = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  show_on_homepage: boolean;
  sort_order: number;
  product_count: number;
};

export type Collection = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  showOnHomepage: boolean;
  sortOrder: number;
  productCount: number;
};
