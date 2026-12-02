export type AdminProduct = {
  id: number;
  name: string;
  slug: string;
  sku: string | null;
  description: string;
  category: {
    id: number;
    name: string;
    slug: string;
    is_active: boolean;
  };
  brand: {
    id: number;
    name: string;
    slug: string;
    is_active: boolean;
  } | null;
  variants: {
    id: number;
    sku: string;
    size: string;
    color: string;
    price: string | number | null;
    stock_quantity: number | null;
  }[];
  images: {
    id: number;
    image: string;
    alt_text: string;
    is_primary: boolean;
  }[];
  price: string | number;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};
