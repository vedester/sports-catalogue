export interface AdminStoreSettings {
  id: number;
  store_name: string;
  tagline: string;
  description: string;
  logo: string | null;
  email: string;
  phone: string;
  whatsapp_number: string;
  address: string;
  city: string;
  country: string;
  currency_code: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
  announcement_text: string;
  announcement_is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type UpdateAdminStoreSettings = Partial<
  Omit<AdminStoreSettings, "id" | "created_at" | "updated_at">
>;
