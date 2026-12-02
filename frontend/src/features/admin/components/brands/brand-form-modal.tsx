

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";

import type { AdminBrand, BrandFormValues } from "../../types/brand";

type BrandFormModalProps = {
  brand: AdminBrand | null;
  onClose: () => void;
  onSubmit: (values: BrandFormValues) => Promise<void>;
};

export function BrandFormModal({
  brand,
  onClose,
  onSubmit,
}: BrandFormModalProps) {
  const isEditing = brand !== null;

  const [name, setName] = useState(brand?.name ?? "");
  const [slug, setSlug] = useState(brand?.slug ?? "");
  const [description, setDescription] = useState(
    brand?.description ?? "",
  );
  const [isActive, setIsActive] = useState(brand?.is_active ?? true);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSaving) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSaving, onClose]);

  function handleNameChange(value: string) {
    setName(value);

    if (!slugManuallyEdited) {
      setSlug(
        value
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, ""),
      );
    }
  }

  async function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const values: BrandFormValues = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim(),
      is_active: isActive,
    };

    if (!values.name || !values.slug) {
      setError("Brand name and URL slug are required.");
      return;
    }

    setIsSaving(true);

    try {
      await onSubmit(values);
    } catch {
      setError("Unable to save the brand. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="brand-modal-title"
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-surface shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <h2 id="brand-modal-title" className="text-lg font-semibold">
              {isEditing ? "Edit brand" : "Add brand"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {isEditing
                ? "Update the brand information."
                : "Add a brand to your product catalogue."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            aria-label="Close modal"
            className="rounded-lg p-2 text-muted transition hover:bg-muted/10 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit}>
          <div className="space-y-5 px-6 py-6">
            <div className="space-y-2">
              <label
                htmlFor="brand-name"
                className="text-sm font-medium"
              >
                Brand name
              </label>
              <input
                id="brand-name"
                type="text"
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                maxLength={100}
                required
                placeholder="e.g. Nike"
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-orange-500"
              />
              <p className="text-xs text-muted">
                Maximum 100 characters.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="brand-slug"
                className="text-sm font-medium"
              >
                URL slug
              </label>
              <input
                id="brand-slug"
                type="text"
                value={slug}
                onChange={(event) => {
                  setSlug(event.target.value);
                  setSlugManuallyEdited(true);
                }}
                required
                placeholder="e.g. nike"
                className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-orange-500"
              />
              <p className="text-xs text-muted">
                Used in URLs. Use lowercase letters, numbers and hyphens.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="brand-description"
                className="text-sm font-medium"
              >
                Description
                <span className="ml-1 font-normal text-muted">
                  (optional)
                </span>
              </label>
              <textarea
                id="brand-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                rows={4}
                placeholder="Write a short description of this brand..."
                className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-orange-500"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(event) => setIsActive(event.target.checked)}
                className="size-4 accent-orange-500"
              />
              <span>
                <span className="block text-sm font-medium">
                  Active brand
                </span>
                <span className="mt-1 block text-xs text-muted">
                  Active brands can be used in the product catalogue.
                </span>
              </span>
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2.5 text-sm text-red-500"
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-lg border border-border px-4 py-2.5 text-sm transition hover:bg-muted/10 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving && (
                <LoaderCircle size={16} className="animate-spin" />
              )}
              {isSaving
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Create brand"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
