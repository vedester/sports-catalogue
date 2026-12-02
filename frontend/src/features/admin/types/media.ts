// frontend/src/features/admin/types/media.ts
export type AdminMediaType = "product" | "category" | "collection";

export type AdminMediaItem = {
  id: string;
  type: AdminMediaType;
  image: string;
  alt_text: string;
  is_primary: boolean | null;
  created_at: string;
  owner_id: number;
  owner_name: string;
  owner_slug: string;
};
