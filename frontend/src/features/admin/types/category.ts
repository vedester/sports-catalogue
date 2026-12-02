// frontend/src/features/admin/types/category.ts
export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string | null;
  is_active: boolean;
  created_at: string;
};

export type CategoryFormValues = {
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
};
