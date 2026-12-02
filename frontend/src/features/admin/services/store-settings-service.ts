import "server-only";

import { cookies } from "next/headers";

import type {
  AdminStoreSettings,
  UpdateAdminStoreSettings,
} from "../types/store-settings";

async function getAccessToken(): Promise<string> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("admin_access_token")?.value;

  if (!accessToken) {
    throw new Error("Your administrator session is unavailable.");
  }

  return accessToken;
}

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function getAdminStoreSettings(): Promise<AdminStoreSettings> {
  const accessToken = await getAccessToken();

  const response = await fetch(
    `${DJANGO_API_URL}/api/v1/manage/settings/`,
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
      `Unable to retrieve store settings. Server responded with ${response.status}.`,
    );
  }

  return (await response.json()) as AdminStoreSettings;
}

export async function updateAdminStoreSettings(
  updates: UpdateAdminStoreSettings,
): Promise<AdminStoreSettings> {
  const accessToken = await getAccessToken();

  const response = await fetch(
    `${DJANGO_API_URL}/api/v1/manage/settings/`,
    {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      message || `Unable to save settings (${response.status}).`,
    );
  }

  return (await response.json()) as AdminStoreSettings;
}
