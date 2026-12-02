

import "server-only";

import { cookies } from "next/headers";

import type { AdminBrand } from "../types/brand";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function getAdminBrands(): Promise<AdminBrand[]> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("admin_access_token")?.value;

  if (!accessToken) {
    throw new Error("Your administrator session is unavailable.");
  }

  const response = await fetch(
    `${DJANGO_API_URL}/api/v1/manage/brands/`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(
      `Unable to retrieve brands. Server responded with ${response.status}.`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The brand API returned an unexpected response.");
  }

  return data as AdminBrand[];
}
