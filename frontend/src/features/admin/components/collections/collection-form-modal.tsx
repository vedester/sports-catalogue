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
import {
  createAdminCollection,
  updateAdminCollection,
} from "../../services/collection-client-service";
import type {
  AdminCollection,
  AdminCollectionPayload,
} from "../../types/collection";

type CollectionFormModalProps = {
  collection: AdminCollection | null;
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

export default function CollectionFormModal({
  collection,
  onClose,
  onSaved,
}: CollectionFormModalProps) {
  const [name, setName] = useState(collection?.name ?? "");
  const [slug, setSlug] = useState(collection?.slug ?? "");
  const [description, setDescription] = useState(
    collection?.description ?? "",
  );
  const [isActive, setIsActive] = useState(
    collection?.is_active ?? true,
  );
  const [showOnHomepage, setShowOnHomepage] = useState(
    collection?.show_on_homepage ?? false,
  );
  const [sortOrder, setSortOrder] = useState(
    String(collection?.sort_order ?? 0),
  );
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    collection !== null,
  );
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(
    null,
  );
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

  function handleNameChange(value: string) {
    setName(value);

    if (!slugManuallyEdited) {
      setSlug(createSlug(value));
    }
  }

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("The collection image must not exceed 5 MB.");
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
    setImageRemoved(Boolean(collection?.image));
    setError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const payload: AdminCollectionPayload = {
      name: name.trim(),
      slug: createSlug(slug),
      description: description.trim(),
      is_active: isActive,
      show_on_homepage: showOnHomepage,
      sort_order: Math.max(0, Number.parseInt(sortOrder, 10) || 0),
      ...(pendingImage ? { image: pendingImage.file } : {}),
      ...(imageRemoved ? { image: null } : {}),
    };

    if (!payload.name || !payload.slug) {
      setError("Collection name and URL slug are required.");
      return;
    }

    setSaving(true);

    try {
      if (collection) {
        await updateAdminCollection(collection.id, payload);
      } else {
        await createAdminCollection(payload);
      }

      onSaved();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save the collection.",
      );
    } finally {
      setSaving(false);
    }
  }

  const currentImage = pendingImage?.preview
    ?? (imageRemoved || !collection?.image
      ? null
      : getApiImageUrl(collection.image));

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
        aria-labelledby="collection-modal-title"
        className="my-auto w-full max-w-xl overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="collection-modal-title" className="text-lg font-semibold">
              {collection ? "Edit collection" : "Add collection"}
            </h2>
            <p className="mt-1 text-sm text-muted">
              {collection
                ? "Update the collection information and storefront settings."
                : "Create a collection to group products on your storefront."}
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
          <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
            <div>
              <label htmlFor="collection-name" className="text-sm font-medium">
                Collection name
              </label>
              <input
                id="collection-name"
                type="text"
                required
                maxLength={100}
                autoFocus
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                placeholder="e.g. Sports"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="collection-slug" className="text-sm font-medium">
                URL slug
              </label>
              <input
                id="collection-slug"
                type="text"
                required
                value={slug}
                onChange={(event) => {
                  setSlug(createSlug(event.target.value));
                  setSlugManuallyEdited(true);
                }}
                placeholder="sports"
                className={inputClassName}
              />
              <p className="mt-2 text-xs text-muted">
                Used in storefront URLs. Use lowercase letters, numbers and hyphens.
              </p>
            </div>

            <div>
              <label
                htmlFor="collection-description"
                className="text-sm font-medium"
              >
                Description
                <span className="ml-1 font-normal text-muted">(optional)</span>
              </label>
              <textarea
                id="collection-description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Briefly describe this collection..."
                className="mt-2 w-full resize-y rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Collection image</label>
              <p className="mt-1 text-xs text-muted">
                Choose an image for the storefront collection. Maximum file size: 5 MB.
              </p>

              {currentImage ? (
                <div className="mt-3 flex items-start gap-3 rounded-lg border border-border bg-background p-3">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-border">
                    <Image
                      src={currentImage}
                      alt="Collection image preview"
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
                        ? "New image selected"
                        : "Existing collection image"}
                    </p>
                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={saving}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-red-500 hover:text-red-400"
                    >
                      <Trash2 size={14} />
                      Remove image
                    </button>
                  </div>
                </div>
              ) : (
                <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background px-4 py-7 text-center transition-colors hover:border-primary">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    {pendingImage ? <ImagePlus size={19} /> : <Upload size={19} />}
                  </span>
                  <span className="mt-3 text-sm font-medium">
                    Upload collection image
                  </span>
                  <span className="mt-1 text-xs text-muted">
                    JPG, PNG or WebP · Maximum 5 MB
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

            <div>
              <label htmlFor="collection-sort-order" className="text-sm font-medium">
                Display order
              </label>
              <input
                id="collection-sort-order"
                type="number"
                min="0"
                step="1"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                className={inputClassName}
              />
              <p className="mt-2 text-xs text-muted">
                Lower numbers appear first when collections are ordered.
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(event) => setIsActive(event.target.checked)}
                  className="mt-0.5 size-4 accent-orange-500"
                />
                <span>
                  <span className="block text-sm font-medium">Active collection</span>
                  <span className="mt-1 block text-xs text-muted">
                    Active collections can be displayed on the public storefront.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border p-4">
                <input
                  type="checkbox"
                  checked={showOnHomepage}
                  onChange={(event) => setShowOnHomepage(event.target.checked)}
                  className="mt-0.5 size-4 accent-orange-500"
                />
                <span>
                  <span className="block text-sm font-medium">Show on homepage</span>
                  <span className="mt-1 block text-xs text-muted">
                    Mark this collection for homepage display. It must also be active.
                  </span>
                </span>
              </label>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2.5 text-sm text-red-500"
              >
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border px-5 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-border px-4 py-2.5 text-sm transition-colors hover:bg-background disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              {saving
                ? "Saving..."
                : collection
                  ? "Save changes"
                  : "Create collection"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
