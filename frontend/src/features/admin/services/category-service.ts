import "server-only";

import { cookies } from "next/headers";

import type { AdminCategory } from "../types/category";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function getAdminCategories(): Promise<AdminCategory[]> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("admin_access_token")?.value;

  if (!accessToken) {
    throw new Error("Your administrator session is unavailable.");
  }

  const response = await fetch(
    `${DJANGO_API_URL}/api/v1/manage/categories/`,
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
      `Unable to retrieve categories. Server responded with ${response.status}.`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The category API returned an unexpected response.");
  }

  return data as AdminCategory[];
}
