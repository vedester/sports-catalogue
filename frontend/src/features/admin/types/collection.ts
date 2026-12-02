export type AdminCollection = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  is_active: boolean;
  show_on_homepage: boolean;
  sort_order: number;
  product_count: number;
  created_at: string;
  updated_at: string;
};

export type AdminCollectionPayload = {
  name: string;
  slug: string;
  description?: string;
  image?: File | null;
  is_active?: boolean;
  show_on_homepage?: boolean;
  sort_order?: number;
};

export type AdminProductCollection = {
  id: number;
  product: number;
  product_name: string;
  collection: number;
  collection_name: string;
  sort_order: number;
  is_featured: boolean;
  created_at: string;
};

export type AdminProductCollectionPayload = {
  product: number;
  sort_order?: number;
  is_featured?: boolean;
};
