// frontend/src/features/admin/components/products/product-form-modal.tsx
"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  X,
  LoaderCircle,
  ImagePlus,
  Trash2,
  Star,
  Upload,
} from "lucide-react";

import type { AdminProduct } from "../../types/product";
import type {
  AdminCollection,
  AdminProductCollection,
} from "../../types/collection";
import {
  createAdminProductCollection,
  deleteAdminProductCollection,
  getAdminCollectionAssignmentsClient,
} from "../../services/collection-client-service";

type ManagementOption = {
  id: number;
  name: string;
  is_active: boolean;
};

type ProductImage = AdminProduct["images"][number];

type PendingImage = {
  key: string;
  file: File;
  preview: string;
};

type ProductFormModalProps = {
  product: AdminProduct | null;
  onClose: () => void;
  onSaved: () => void;
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getApiError(data: unknown): string {
  if (!data || typeof data !== "object") {
    return "The request could not be completed.";
  }

  const errors = data as Record<string, unknown>;

  if (typeof errors.detail === "string") {
    return errors.detail;
  }

  return Object.entries(errors)
    .map(([field, value]) => {
      const message = Array.isArray(value)
        ? value.join(", ")
        : typeof value === "object" && value !== null
          ? JSON.stringify(value)
          : String(value);

      return `${field}: ${message}`;
    })
    .join(" ");
}

async function getResponseError(response: Response): Promise<string> {
  const data: unknown = await response.json().catch(() => null);
  return getApiError(data);
}

function getImageUrl(image: string): string {
  try {
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

    return new URL(image, apiBase).toString();
  } catch {
    return image;
  }
}

export default function ProductFormModal({
  product,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [sku, setSku] = useState(product?.sku ?? "");
  const [description, setDescription] = useState(
    product?.description ?? "",
  );
  const [categoryId, setCategoryId] = useState(
    product ? String(product.category.id) : "",
  );
  const [brandId, setBrandId] = useState(
    product?.brand ? String(product.brand.id) : "",
  );
  const [price, setPrice] = useState(
    product ? String(product.price) : "",
  );
  const [isFeatured, setIsFeatured] = useState(
    product?.is_featured ?? false,
  );
  const [isPublished, setIsPublished] = useState(
    product?.is_published ?? false,
  );

  const [categories, setCategories] = useState<ManagementOption[]>([]);
  const [brands, setBrands] = useState<ManagementOption[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [selectedCollectionIds, setSelectedCollectionIds] = useState<number[]>([]);
  const [existingCollectionAssignments, setExistingCollectionAssignments] =
    useState<AdminProductCollection[]>([]);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");

  // A newly created product receives its ID before image uploads begin.
  // Keeping that ID allows failed uploads to be retried without creating
  // another product.
  const [targetProductId, setTargetProductId] = useState<number | null>(
    product?.id ?? null,
  );

  const [existingImages, setExistingImages] = useState<ProductImage[]>(
    product?.images ?? [],
  );
  const [pendingImages, setPendingImages] = useState<PendingImage[]>([]);
  const [primaryImageKey, setPrimaryImageKey] = useState<string | null>(
    (() => {
      const primary = product?.images.find((image) => image.is_primary);
      return primary ? `existing-${primary.id}` : null;
    })(),
  );

  const [saving, setSaving] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [imageMessage, setImageMessage] = useState("");

  const previewUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = previewUrls.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const [categoryResponse, brandResponse, collectionResponse] =
          await Promise.all([
            fetch("/api/admin/categories", { cache: "no-store" }),
            fetch("/api/admin/brands", { cache: "no-store" }),
            fetch("/api/admin/collections", { cache: "no-store" }),
          ]);

        if (
          !categoryResponse.ok ||
          !brandResponse.ok ||
          !collectionResponse.ok
        ) {
          throw new Error(
            "Unable to load categories, brands and collections. Please refresh and try again.",
          );
        }

        const [categoryData, brandData, collectionData]: [
          unknown,
          unknown,
          unknown,
        ] = await Promise.all([
          categoryResponse.json(),
          brandResponse.json(),
          collectionResponse.json(),
        ]);

        if (
          !Array.isArray(categoryData) ||
          !Array.isArray(brandData) ||
          !Array.isArray(collectionData)
        ) {
          throw new Error(
            "The category, brand or collection API returned invalid data.",
          );
        }

        const loadedCollections = collectionData as AdminCollection[];
        let productAssignments: AdminProductCollection[] = [];

        if (product) {
          const assignmentGroups = await Promise.all(
            loadedCollections.map((collection) =>
              getAdminCollectionAssignmentsClient(collection.id),
            ),
          );

          productAssignments = assignmentGroups
            .flat()
            .filter((assignment) => assignment.product === product.id);
        }

        if (!cancelled) {
          setCategories(categoryData as ManagementOption[]);
          setBrands(brandData as ManagementOption[]);
          setCollections(loadedCollections);
          setExistingCollectionAssignments(productAssignments);
          setSelectedCollectionIds(
            productAssignments.map((assignment) => assignment.collection),
          );
        }
      } catch (error) {
        if (!cancelled) {
          setOptionsError(
            error instanceof Error
              ? error.message
              : "Unable to load product form options.",
          );
        }
      } finally {
        if (!cancelled) {
          setOptionsLoading(false);
        }
      }
    }

    void loadOptions();

    return () => {
      cancelled = true;
    };
  }, [product]);

  function handleImageSelection(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    setFormError("");
    setImageMessage("");

    const validFiles: PendingImage[] = [];
    const errors: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        errors.push(`${file.name}: select an image file.`);
        continue;
      }

      if (file.size > MAX_IMAGE_SIZE) {
        errors.push(`${file.name}: image exceeds the 5 MB limit.`);
        continue;
      }

      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);

      validFiles.push({
        key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview,
      });
    }

    if (validFiles.length > 0) {
      setPendingImages((current) => {
        const next = [...current, ...validFiles];

        if (!primaryImageKey && existingImages.length === 0) {
          setPrimaryImageKey(`new-${next[0].key}`);
        }

        return next;
      });
    }

    if (errors.length > 0) {
      setFormError(errors.join(" "));
    }
  }

  function removePendingImage(key: string) {
    const image = pendingImages.find((item) => item.key === key);

    if (image) {
      URL.revokeObjectURL(image.preview);
      previewUrls.current.delete(image.preview);
    }

    setPendingImages((current) =>
      current.filter((item) => item.key !== key),
    );

    if (primaryImageKey === `new-${key}`) {
      const replacement = existingImages.find(
        (item) => item.is_primary,
      );

      setPrimaryImageKey(
        replacement ? `existing-${replacement.id}` : null,
      );
    }
  }

  async function uploadPendingImages(productId: number) {
    const filesToUpload = [...pendingImages];

    for (const pending of filesToUpload) {
      const formData = new FormData();

      formData.append("image", pending.file);
      formData.append("alt_text", `${name.trim()} product image`);
      formData.append(
        "is_primary",
        String(primaryImageKey === `new-${pending.key}`),
      );

      const response = await fetch(
        `/api/admin/products/${productId}/images`,
        {
          method: "POST",
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error(
          `Could not upload ${pending.file.name}: ${await getResponseError(response)}`,
        );
      }

      const uploadedImage = (await response.json()) as ProductImage;

      setExistingImages((current) => [...current, uploadedImage]);

      if (primaryImageKey === `new-${pending.key}`) {
        setPrimaryImageKey(`existing-${uploadedImage.id}`);
      }

      setPendingImages((current) =>
        current.filter((item) => item.key !== pending.key),
      );

      URL.revokeObjectURL(pending.preview);
      previewUrls.current.delete(pending.preview);
    }
  }

  async function changePrimaryImage(imageId: number) {
    setFormError("");
    setImageMessage("");

    const response = await fetch(`/api/admin/images/${imageId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ is_primary: true }),
    });

    if (!response.ok) {
      throw new Error(await getResponseError(response));
    }

    setExistingImages((current) =>
      current.map((image) => ({
        ...image,
        is_primary: image.id === imageId,
      })),
    );

    setPrimaryImageKey(`existing-${imageId}`);
  }

  async function handleDeleteImage(image: ProductImage) {
    const confirmed = window.confirm(
      "Remove this image from the product?",
    );

    if (!confirmed) {
      return;
    }

    setDeletingImageId(image.id);
    setFormError("");
    setImageMessage("");

    try {
      const response = await fetch(`/api/admin/images/${image.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await getResponseError(response));
      }

      setExistingImages((current) =>
        current.filter((item) => item.id !== image.id),
      );

      if (primaryImageKey === `existing-${image.id}`) {
        setPrimaryImageKey(null);
      }

      setImageMessage("Image removed successfully.");
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Unable to remove image.",
      );
    } finally {
      setDeletingImageId(null);
    }
  }

  async function syncProductCollections(productId: number) {
    let currentAssignments = [...existingCollectionAssignments];

    const assignmentsToCreate = selectedCollectionIds.filter(
      (collectionId) =>
        !currentAssignments.some(
          (assignment) => assignment.collection === collectionId,
        ),
    );

    for (const collectionId of assignmentsToCreate) {
      const assignment = await createAdminProductCollection(collectionId, {
        product: productId,
      });

      currentAssignments = [...currentAssignments, assignment];
      setExistingCollectionAssignments(currentAssignments);
    }

    const assignmentsToDelete = currentAssignments.filter(
      (assignment) => !selectedCollectionIds.includes(assignment.collection),
    );

    for (const assignment of assignmentsToDelete) {
      await deleteAdminProductCollection(assignment.id);

      currentAssignments = currentAssignments.filter(
        (item) => item.id !== assignment.id,
      );
      setExistingCollectionAssignments(currentAssignments);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setImageMessage("");

    if (!categoryId) {
      setFormError("Please select a category.");
      return;
    }

    if (!slug.trim()) {
      setFormError("A valid product slug is required.");
      return;
    }

    if (!price || Number(price) <= 0) {
      setFormError("Enter a valid product price.");
      return;
    }

    const payload = {
      name: name.trim(),
      slug: slug.trim(),
      sku: sku.trim() || null,
      description: description.trim(),
      category_id: Number(categoryId),
      brand_id: brandId ? Number(brandId) : null,
      price,
      is_featured: isFeatured,
      is_published: isPublished,
    };

    setSaving(true);

    try {
      let productId = targetProductId;

      // Save the product first so that it has an ID for image uploads.
      const response = await fetch(
        productId
          ? `/api/admin/products/${productId}`
          : "/api/admin/products",
        {
          method: productId ? "PATCH" : "POST",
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

      const savedProduct: unknown = await response.json();

      if (
        !productId &&
        savedProduct &&
        typeof savedProduct === "object" &&
        "id" in savedProduct &&
        typeof savedProduct.id === "number"
      ) {
        productId = savedProduct.id;
        setTargetProductId(productId);
      }

      if (!productId) {
        throw new Error(
          "The product was saved, but the API did not return its ID. Images cannot be uploaded yet.",
        );
      }

      // If an existing image was selected as primary, update it first.
      if (
        primaryImageKey?.startsWith("existing-") &&
        existingImages.some(
          (image) =>
            `existing-${image.id}` === primaryImageKey &&
            !image.is_primary,
        )
      ) {
        const imageId = Number(primaryImageKey.replace("existing-", ""));
        await changePrimaryImage(imageId);
      }

      // Synchronise collection membership separately from the product.
      await syncProductCollections(productId);

      // Upload images one at a time. Successful uploads are removed from
      // the pending queue immediately, so retries only send failed files.
      await uploadPendingImages(productId);

      onSaved();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save the product.",
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "mt-1.5 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary";

  const labelClass = "text-sm font-medium text-foreground";

  const totalImages = existingImages.length + pendingImages.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !saving &&
          !deletingImageId
        ) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h2 id="product-form-title" className="text-lg font-semibold">
              {targetProductId ? "Edit product" : "Add product"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Manage product details and its image gallery.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving || Boolean(deletingImageId)}
            aria-label="Close product form"
            className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto">
          <div className="space-y-6 p-5 sm:p-6">
            {optionsError && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-500">
                {optionsError}
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-500"
              >
                {formError}
              </div>
            )}

            {imageMessage && (
              <div
                role="status"
                className="rounded-lg border border-green-500/20 bg-green-500/5 p-3 text-sm text-green-600"
              >
                {imageMessage}
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>
                Product name *
                <input
                  required
                  maxLength={200}
                  value={name}
                  onChange={(event) => {
                    const value = event.target.value;
                    setName(value);

                    if (!slugManuallyEdited) {
                      setSlug(createSlug(value));
                    }
                  }}
                  placeholder="e.g. Arsenal Home Jersey"
                  className={inputClass}
                />
              </label>

              <label className={labelClass}>
                Product SKU
                <input
                  maxLength={100}
                  value={sku}
                  onChange={(event) => setSku(event.target.value)}
                  placeholder="e.g. ARS-HOME-001"
                  className={inputClass}
                />
              </label>
            </div>

            <label className={labelClass}>
              URL slug *
              <input
                required
                maxLength={200}
                value={slug}
                onChange={(event) => {
                  setSlug(createSlug(event.target.value));
                  setSlugManuallyEdited(true);
                }}
                placeholder="arsenal-home-jersey"
                className={inputClass}
              />
              <span className="mt-1 block text-xs font-normal text-muted">
                Generated from the product name. You can also edit it.
              </span>
            </label>

            <label className={labelClass}>
              Description
              <textarea
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the product..."
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors focus:border-primary"
              />
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelClass}>
                Category *
                <select
                  required
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  disabled={optionsLoading || Boolean(optionsError)}
                  className={inputClass}
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                      {!category.is_active ? " (Inactive)" : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelClass}>
                Brand
                <select
                  value={brandId}
                  onChange={(event) => setBrandId(event.target.value)}
                  disabled={optionsLoading || Boolean(optionsError)}
                  className={inputClass}
                >
                  <option value="">No brand</option>
                  {brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                      {!brand.is_active ? " (Inactive)" : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className={labelClass}>
              Price (KES) *
              <input
                required
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="e.g. 2500"
                className={inputClass}
              />
            </label>

            {/* Collection assignment */}
            <section className="space-y-4 rounded-xl border border-border p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Collections
                  </h3>
                  <p className="mt-1 max-w-xl text-xs leading-5 text-muted">
                    Choose where this product should appear. You can include
                    it in more than one collection.
                  </p>
                </div>

                <span className="rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs font-medium text-primary">
                  {selectedCollectionIds.length} selected
                </span>
              </div>

              {collections.length === 0 && !optionsLoading ? (
                <div className="rounded-lg border border-dashed border-border bg-background/50 px-4 py-6 text-center">
                  <p className="text-sm font-medium text-foreground">
                    No collections available
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    You can still save this product. Create collections from
                    the Collections section of the admin panel.
                  </p>
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-2">
                  {collections.map((collection) => {
                    const isSelected = selectedCollectionIds.includes(
                      collection.id,
                    );
                    const isUnavailable =
                      !collection.is_active && !isSelected;

                    return (
                      <label
                        key={collection.id}
                        className={[
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors",
                          isSelected
                            ? "border-primary/50 bg-primary/5"
                            : "border-border bg-background/40 hover:border-primary/30 hover:bg-background",
                          isUnavailable
                            ? "cursor-not-allowed opacity-60"
                            : "",
                        ].join(" ")}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          disabled={isUnavailable || optionsLoading || saving}
                          onChange={(event) => {
                            setSelectedCollectionIds((current) =>
                              event.target.checked
                                ? [...current, collection.id]
                                : current.filter(
                                    (id) => id !== collection.id,
                                  ),
                            );
                          }}
                          className="mt-0.5 size-4 shrink-0 accent-primary"
                        />

                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-medium text-foreground">
                              {collection.name}
                            </span>

                            {!collection.is_active && (
                              <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-600">
                                Inactive
                              </span>
                            )}
                          </span>

                          {collection.description && (
                            <span className="mt-1 block text-xs leading-5 text-muted">
                              {collection.description}
                            </span>
                          )}

                          {isUnavailable && (
                            <span className="mt-1 block text-[11px] text-muted">
                              Inactive collections cannot be newly assigned.
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              <p className="text-xs leading-5 text-muted">
                Collection membership is optional. Removing a selection only
                removes this product from that collection; it does not delete
                the product.
              </p>
            </section>

            <div className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(event) => setIsFeatured(event.target.checked)}
                  className="mt-1 size-4 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium">
                    Featured product
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    Highlight this product in featured sections.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(event) => setIsPublished(event.target.checked)}
                  className="mt-1 size-4 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium">
                    Publish product
                  </span>
                  <span className="mt-1 block text-xs text-muted">
                    Make this product visible in the public catalogue.
                  </span>
                </span>
              </label>
            </div>

            {/* Product image gallery */}
            <section className="space-y-4 rounded-xl border border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold">
                    <ImagePlus size={17} />
                    Product images
                    <span className="text-xs font-normal text-muted">
                      ({totalImages})
                    </span>
                  </h3>
                  <p className="mt-1 text-xs text-muted">
                    Select multiple images. Each image can be up to 5 MB.
                  </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-background">
                  <Upload size={15} />
                  Add images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={saving}
                    onChange={handleImageSelection}
                    className="sr-only"
                  />
                </label>
              </div>

              {totalImages === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/40 px-4 py-8 text-center">
                  <ImagePlus size={28} className="text-muted" />
                  <p className="mt-3 text-sm font-medium">
                    No product images selected
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Add product photos to display them in your catalogue.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {existingImages.map((image) => {
                    const imageKey = `existing-${image.id}`;

                    return (
                      <div
                        key={image.id}
                        className="overflow-hidden rounded-lg border border-border bg-background"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={getImageUrl(image.image)}
                            alt={image.alt_text || name || "Product image"}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, 200px"
                            className="object-cover"
                          />
                        </div>

                        <div className="space-y-2 p-2.5">
                          <label className="flex cursor-pointer items-center gap-2 text-xs">
                            <input
                              type="radio"
                              name="primary-product-image"
                              checked={primaryImageKey === imageKey}
                              onChange={() => {
                                setPrimaryImageKey(imageKey);
                                setImageMessage(
                                  "Primary image selection will be saved when you save the product.",
                                );
                              }}
                              disabled={saving || Boolean(deletingImageId)}
                              className="accent-primary"
                            />
                            <Star
                              size={13}
                              className={
                                primaryImageKey === imageKey
                                  ? "fill-current text-amber-500"
                                  : "text-muted"
                              }
                            />
                            Primary image
                          </label>

                          <button
                            type="button"
                            onClick={() => void handleDeleteImage(image)}
                            disabled={saving || deletingImageId === image.id}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-500/20 px-2 py-1.5 text-xs text-red-500 transition-colors hover:bg-red-500/5 disabled:opacity-50"
                          >
                            {deletingImageId === image.id ? (
                              <LoaderCircle size={13} className="animate-spin" />
                            ) : (
                              <Trash2 size={13} />
                            )}
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {pendingImages.map((image) => {
                    const imageKey = `new-${image.key}`;

                    return (
                      <div
                        key={image.key}
                        className="overflow-hidden rounded-lg border border-dashed border-primary/50 bg-background"
                      >
                        <div className="relative aspect-square">
                          <Image
                            src={image.preview}
                            alt={image.file.name}
                            fill
                            unoptimized
                            sizes="(max-width: 640px) 50vw, 200px"
                            className="object-cover"
                          />
                          <span className="absolute left-2 top-2 rounded-md bg-black/70 px-2 py-1 text-[10px] text-white">
                            Pending upload
                          </span>
                        </div>

                        <div className="space-y-2 p-2.5">
                          <p className="truncate text-xs text-muted">
                            {image.file.name}
                          </p>

                          <label className="flex cursor-pointer items-center gap-2 text-xs">
                            <input
                              type="radio"
                              name="primary-product-image"
                              checked={primaryImageKey === imageKey}
                              onChange={() => setPrimaryImageKey(imageKey)}
                              disabled={saving}
                              className="accent-primary"
                            />
                            <Star
                              size={13}
                              className={
                                primaryImageKey === imageKey
                                  ? "fill-current text-amber-500"
                                  : "text-muted"
                              }
                            />
                            Primary image
                          </label>

                          <button
                            type="button"
                            onClick={() => removePendingImage(image.key)}
                            disabled={saving}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-red-500/20 px-2 py-1.5 text-xs text-red-500 transition-colors hover:bg-red-500/5 disabled:opacity-50"
                          >
                            <Trash2 size={13} />
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <p className="text-xs text-muted">
                The primary image is used as the main product photo. You can
                change it at any time.
              </p>
            </section>

            {optionsLoading && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <LoaderCircle size={15} className="animate-spin" />
                Loading categories, brands and collections...
              </p>
            )}

            {saving && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <LoaderCircle size={15} className="animate-spin" />
                Saving product and uploading images. Please wait...
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border bg-background/40 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={saving || Boolean(deletingImageId)}
              className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-background disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                Boolean(deletingImageId) ||
                optionsLoading ||
                Boolean(optionsError)
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              {saving
                ? "Saving..."
                : targetProductId
                  ? pendingImages.length > 0
                    ? "Save and upload images"
                    : "Save changes"
                  : "Create product"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
