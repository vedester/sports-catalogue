/**
 * Resolves a Django media path into a browser-accessible URL.
 *
 * Django may return either an absolute URL or a relative media path.
 */
export function getApiImageUrl(image: string): string {
  try {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

    return new URL(image, apiBase).toString();
  } catch {
    return image;
  }
}
