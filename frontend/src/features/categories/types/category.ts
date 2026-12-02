// frontend/src/features/categories/types/category.ts
/**
 * Category returned by the Django REST API.
 */
export type CategoryApi = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  is_active: boolean;
  created_at: string;
};

/**
 * Category shape used by the frontend components.
 */
export type Category = {
  name: string;
  slug: string;
  description: string;
  image: string;
};
