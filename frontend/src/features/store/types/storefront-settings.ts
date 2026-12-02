export interface StorefrontLink {
  label: string;
  href: string;
  is_visible: boolean;
  sort_order: number;
}

export interface StorefrontSettings {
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

  header_navigation: StorefrontLink[];
  header_cta_label: string;
  header_cta_url: string;
  header_cta_is_active: boolean;

  footer_explore_links: StorefrontLink[];
  footer_support_links: StorefrontLink[];
  footer_tagline: string;
  show_staff_login: boolean;
}
