// frontend/src/features/admin/services/media-service.ts
import type { AdminMediaItem } from "../types/media";

export async function getAdminMedia(): Promise<AdminMediaItem[]> {
  const response = await fetch("/api/admin/media/", {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (response.status === 401) {
    throw new Error("Your administrator session has expired.");
  }

  if (!response.ok) {
    throw new Error(
      `Unable to retrieve media. Server responded with ${response.status}.`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The media API returned an unexpected response.");
  }

  return data as AdminMediaItem[];
}
