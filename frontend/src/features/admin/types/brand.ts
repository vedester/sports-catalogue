

export type AdminBrand = {
  id: number;
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
  created_at: string;
};

export type BrandFormValues = {
  name: string;
  slug: string;
  description: string;
  is_active: boolean;
};
