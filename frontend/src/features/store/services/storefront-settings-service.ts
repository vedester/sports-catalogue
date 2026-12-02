

import "server-only";
import { connection } from "next/server";

import type { StorefrontSettings } from "../types/storefront-settings";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1"
).replace(/\/+$/, "");

const defaultSettings: StorefrontSettings = {
  store_name: "Sports Catalogue",
  tagline: "",
  description:
    "Discover quality sports equipment, footwear, apparel and accessories. Find the right gear for every game.",
  logo: null,

  email: "",
  phone: "",
  whatsapp_number: "",
  address: "",
  city: "",
  country: "Kenya",

  currency_code: "KES",

  instagram_url: "",
  facebook_url: "",
  tiktok_url: "",

  announcement_text: "Discover your next favourite sports essential.",
  announcement_is_active: true,

  header_navigation: [
    { label: "Home", href: "/", is_visible: true, sort_order: 0 },
    { label: "Shop", href: "/products", is_visible: true, sort_order: 1 },
    { label: "Categories", href: "/categories", is_visible: true, sort_order: 2 },
    { label: "Featured", href: "/#featured", is_visible: true, sort_order: 3 },
  ],
  header_cta_label: "Shop Now",
  header_cta_url: "/products",
  header_cta_is_active: true,

  footer_explore_links: [
    { label: "All Products", href: "/products", is_visible: true, sort_order: 0 },
    { label: "Categories", href: "/categories", is_visible: true, sort_order: 1 },
    { label: "Featured Products", href: "/#featured", is_visible: true, sort_order: 2 },
  ],
  footer_support_links: [
    { label: "Contact Us", href: "/contact", is_visible: true, sort_order: 0 },
    { label: "About Us", href: "/about", is_visible: true, sort_order: 1 },
  ],
  footer_tagline: "Built for every game.",
  show_staff_login: true,
};

export async function getStorefrontSettings(): Promise<StorefrontSettings> {
  await connection();
  try {
    const response = await fetch(`${API_BASE_URL}/settings/`, {
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(
        `Storefront settings request failed with status ${response.status}.`,
      );
    }

    const data: unknown = await response.json();

    if (!data || typeof data !== "object") {
      throw new Error("The storefront settings response is invalid.");
    }

    return {
      ...defaultSettings,
      ...(data as Partial<StorefrontSettings>),
    };
  } catch (error) {
    console.error("Unable to load storefront settings:", error);
    return defaultSettings;
  }
}
