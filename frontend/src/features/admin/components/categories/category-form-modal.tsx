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
  ImagePlus,
  LoaderCircle,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { getApiImageUrl } from "@/lib/images";
import type {
  AdminCategory,
  CategoryFormValues,
} from "../../types/category";

type CategoryFormModalProps = {
  category: AdminCategory | null;
  onClose: () => void;
  onSaved: () => void;
};

type PendingImage = {
  file: File;
  preview: string;
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function getErrorMessage(data: unknown): string {
  if (!data || typeof data !== "object") {
    return "Unable to save the category.";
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

export default function CategoryFormModal({
  category,
  onClose,
  onSaved,
}: CategoryFormModalProps) {
  const [values, setValues] = useState<CategoryFormValues>({
    name: category?.name ?? "",
    slug: category?.slug ?? "",
    description: category?.description ?? "",
    is_active: category?.is_active ?? true,
  });

  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [imageRemoved, setImageRemoved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const previewUrls = useRef(new Set<string>());

 useEffect(() => {
  const urls = previewUrls.current;

  return () => {
    urls.forEach((url) => URL.revokeObjectURL(url));
    urls.clear();
  };
}, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !saving) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, saving]);

  function updateName(name: string) {
    setValues((current) => ({
      ...current,
      name,
      slug: slugManuallyEdited ? current.slug : createSlug(name),
    }));
  }

  function updateSlug(slug: string) {
    setSlugManuallyEdited(true);
    setValues((current) => ({ ...current, slug: createSlug(slug) }));
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    // Allow the same file to be selected again after removal.
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("The category image must not exceed 5 MB.");
      return;
    }

    if (pendingImage) {
      URL.revokeObjectURL(pendingImage.preview);
      previewUrls.current.delete(pendingImage.preview);
    }

    const preview = URL.createObjectURL(file);
    previewUrls.current.add(preview);

    setPendingImage({ file, preview });
    setImageRemoved(false);
    setError("");
  }

  function removeImage() {
    if (pendingImage) {
      URL.revokeObjectURL(pendingImage.preview);
      previewUrls.current.delete(pendingImage.preview);
    }

    setPendingImage(null);
    setImageRemoved(Boolean(category?.image));
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const payload: CategoryFormValues = {
      name: values.name.trim(),
      slug: createSlug(values.slug),
      description: values.description.trim(),
      is_active: values.is_active,
    };

    if (!payload.name || !payload.slug) {
      setError("Category name and slug are required.");
      return;
    }

    setSaving(true);

    try {
      const endpoint = category
        ? `/api/admin/categories/${category.id}`
        : "/api/admin/categories";

      const formData = new FormData();

      formData.append("name", payload.name);
      formData.append("slug", payload.slug);
      formData.append("description", payload.description);
      formData.append("is_active", String(payload.is_active));

      if (pendingImage) {
        formData.append("image", pendingImage.file);
      }

      const useMultipart = Boolean(pendingImage);
      const requestBody = useMultipart
        ? formData
        : JSON.stringify({
            ...payload,
            ...(imageRemoved ? { image: null } : {}),
          });

      const response = await fetch(endpoint, {
        method: category ? "PATCH" : "POST",
        headers: useMultipart
          ? { Accept: "application/json" }
          : {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
        body: requestBody,
      });

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null);
        throw new Error(getErrorMessage(data));
      }

      onSaved();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save the category.",
      );
    } finally {
      setSaving(false);
    }
  }

  const currentImage = pendingImage?.preview
    ?? (imageRemoved || !category?.image
      ? null
      : getApiImageUrl(category.image));

  const inputClassName =
    "mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-modal-title"
        className="my-auto w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="category-modal-title" className="text-lg font-semibold">
              {category ? "Edit category" : "Add category"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {category
                ? "Update the category information and image."
                : "Create a category for your product catalogue."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-5">
            <div>
              <label htmlFor="category-name" className="text-sm font-medium">
                Category name
              </label>
              <input
                id="category-name"
                type="text"
                required
                maxLength={100}
                autoFocus
                value={values.name}
                onChange={(event) => updateName(event.target.value)}
                placeholder="e.g. Men's Kits"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="category-slug" className="text-sm font-medium">
                URL slug
              </label>
              <input
                id="category-slug"
                type="text"
                required
                value={values.slug}
                onChange={(event) => updateSlug(event.target.value)}
                placeholder="mens-kits"
                className={inputClassName}
              />
              <p className="mt-2 text-xs text-muted">
                Used in category URLs. Use lowercase letters, numbers and hyphens.
              </p>
            </div>

            <div>
              <label
                htmlFor="category-description"
                className="text-sm font-medium"
              >
                Description
                <span className="ml-1 font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="category-description"
                rows={4}
                value={values.description}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Briefly describe this category..."
                className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Category image</label>
              <p className="mt-1 text-xs text-muted">
                Choose an image to represent this category. Maximum file size: 5 MB.
              </p>

              {currentImage ? (
                <div className="mt-3 flex items-start gap-3 rounded-lg border border-border bg-background p-3">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-border">
                    <Image
                      src={currentImage}
                      alt="Category image preview"
                      fill
                      unoptimized
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {pendingImage ? pendingImage.file.name : "Current image"}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {pendingImage
                        ? `${(pendingImage.file.size / (1024 * 1024)).toFixed(2)} MB`
                        : "This image is currently saved for the category."}
                    </p>
                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={saving}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-400 disabled:opacity-50"
                    >
                      <Trash2 size={14} />
                      Remove image
                    </button>
                  </div>
                </div>
              ) : (
                <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background px-4 py-6 text-center transition-colors hover:border-primary">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-primary">
                    <ImagePlus size={20} />
                  </span>
                  <span className="mt-3 text-sm font-medium">
                    Choose a category image
                  </span>
                  <span className="mt-1 text-xs text-muted">
                    PNG, JPG, WEBP or another supported image format
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={saving}
                    className="sr-only"
                  />
                </label>
              )}

              {currentImage && (
                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-primary hover:opacity-80">
                  <Upload size={15} />
                  Replace image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={saving}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
              <input
                type="checkbox"
                checked={values.is_active}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    is_active: event.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
              />
              <span>
                <span className="block text-sm font-medium">
                  Active category
                </span>
                <span className="mt-1 block text-xs text-muted">
                  Active categories can be used when managing products.
                </span>
              </span>
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-3 text-sm text-red-500"
              >
                {error}
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border bg-background/40 px-5 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="h-10 rounded-lg border border-border px-4 text-sm font-medium text-muted transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              {saving
                ? "Saving..."
                : category
                  ? "Save changes"
                  : "Create category"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
