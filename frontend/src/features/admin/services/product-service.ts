import "server-only";

import { cookies } from "next/headers";

import type { AdminProduct } from "../types/product";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function getAdminProducts(): Promise<AdminProduct[]> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("admin_access_token")?.value;

  if (!accessToken) {
    throw new Error("Your administrator session is unavailable.");
  }

  const response = await fetch(
    `${DJANGO_API_URL}/api/v1/manage/products/`,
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
      `Unable to retrieve products. Server responded with ${response.status}.`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The product API returned an unexpected response.");
  }

  return data as AdminProduct[];
}
