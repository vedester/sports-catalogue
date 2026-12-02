import type {
  AdminCollection,
  AdminCollectionPayload,
  AdminProductCollection,
  AdminProductCollectionPayload,
} from "../types/collection";

async function getResponseError(response: Response): Promise<string> {
  const data: unknown = await response.json().catch(() => null);

  if (!data || typeof data !== "object") {
    return `Request failed with status ${response.status}.`;
  }

  if ("detail" in data && typeof data.detail === "string") {
    return data.detail;
  }

  return Object.entries(data)
    .map(([field, value]) => {
      const message = Array.isArray(value)
        ? value.join(" ")
        : typeof value === "string"
          ? value
          : JSON.stringify(value);

      return `${field}: ${message}`;
    })
    .join(" ");
}

function buildCollectionRequest(
  payload: AdminCollectionPayload,
): { body: FormData | string; headers?: HeadersInit } {
  const { image, ...fields } = payload;

  if (image instanceof File) {
    const formData = new FormData();

    Object.entries(fields).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, String(value));
      }
    });

    formData.append("image", image);

    return { body: formData };
  }

  return {
    body: JSON.stringify({
      ...fields,
      ...(image === null ? { image: null } : {}),
    }),
    headers: { "Content-Type": "application/json" },
  };
}

export async function createAdminCollection(
  payload: AdminCollectionPayload,
): Promise<AdminCollection> {
  const request = buildCollectionRequest(payload);

  const response = await fetch("/api/admin/collections/", {
    method: "POST",
    headers: {
      Accept: "application/json",
      ...request.headers,
    },
    body: request.body,
  });

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }

  return (await response.json()) as AdminCollection;
}

export async function updateAdminCollection(
  id: number,
  payload: AdminCollectionPayload,
): Promise<AdminCollection> {
  const request = buildCollectionRequest(payload);

  const response = await fetch(`/api/admin/collections/${id}/`, {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      ...request.headers,
    },
    body: request.body,
  });

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }

  return (await response.json()) as AdminCollection;
}

export async function deleteAdminCollection(id: number): Promise<void> {
  const response = await fetch(`/api/admin/collections/${id}/`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }
}

export async function getAdminCollectionAssignmentsClient(
  collectionId: number,
): Promise<AdminProductCollection[]> {
  const response = await fetch(
    `/api/admin/collections/${collectionId}/products/`,
    {
      headers: { Accept: "application/json" },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The collection assignment API returned invalid data.");
  }

  return data as AdminProductCollection[];
}

export async function createAdminProductCollection(
  collectionId: number,
  payload: AdminProductCollectionPayload,
): Promise<AdminProductCollection> {
  const response = await fetch(
    `/api/admin/collections/${collectionId}/products/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }

  return (await response.json()) as AdminProductCollection;
}

export async function updateAdminProductCollection(
  assignmentId: number,
  payload: Partial<AdminProductCollectionPayload>,
): Promise<AdminProductCollection> {
  const response = await fetch(
    `/api/admin/collection-products/${assignmentId}/`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }

  return (await response.json()) as AdminProductCollection;
}

export async function deleteAdminProductCollection(
  assignmentId: number,
): Promise<void> {
  const response = await fetch(
    `/api/admin/collection-products/${assignmentId}/`,
    { method: "DELETE" },
  );

  if (!response.ok) {
    throw new Error(await getResponseError(response));
  }
}
