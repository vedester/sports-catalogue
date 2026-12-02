"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  CheckCircle2,
  FolderPlus,
  Layers,
  LoaderCircle,
  Pencil,
  Search,
  SlidersHorizontal,
  ToggleLeft,
  ToggleRight,
  Trash2,
  XCircle,
} from "lucide-react";

import { getApiImageUrl } from "@/lib/images";
import {
  deleteAdminCollection,
  updateAdminCollection,
} from "../../services/collection-client-service";
import type { AdminCollection } from "../../types/collection";
import CollectionFormModal from "./collection-form-modal";

type CollectionFilter = "all" | "active" | "inactive";

export default function CollectionList({
  collections,
}: {
  collections: AdminCollection[];
}) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CollectionFilter>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingCollection, setEditingCollection] =
    useState<AdminCollection | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const filteredCollections = useMemo(() => {
    const query = search.trim().toLowerCase();

    return collections.filter((collection) => {
      const matchesSearch =
        !query ||
        collection.name.toLowerCase().includes(query) ||
        collection.slug.toLowerCase().includes(query) ||
        collection.description.toLowerCase().includes(query);

      const matchesStatus =
        filter === "all" ||
        (filter === "active" && collection.is_active) ||
        (filter === "inactive" && !collection.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [collections, search, filter]);

  const activeCount = collections.filter(
    (collection) => collection.is_active,
  ).length;

  const inactiveCount = collections.length - activeCount;

  const homepageCount = collections.filter(
    (collection) => collection.show_on_homepage && collection.is_active,
  ).length;

  const filters: {
    label: string;
    value: CollectionFilter;
    count: number;
  }[] = [
    { label: "All collections", value: "all", count: collections.length },
    { label: "Active", value: "active", count: activeCount },
    { label: "Inactive", value: "inactive", count: inactiveCount },
  ];

  function openCreateForm() {
    setFeedback("");
    setEditingCollection(null);
    setShowForm(true);
  }

  function openEditForm(collection: AdminCollection) {
    setFeedback("");
    setEditingCollection(collection);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingCollection(null);
  }

  function handleSaved() {
    closeForm();
    setFeedback("Collection saved successfully.");
    router.refresh();
  }

  async function toggleCollectionStatus(collection: AdminCollection) {
    const nextStatus = !collection.is_active;
    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${collection.name}"?`,
    );

    if (!confirmed) return;

    setFeedback("");
    setUpdatingId(collection.id);

    try {
      await updateAdminCollection(collection.id, {
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        is_active: nextStatus,
        show_on_homepage: collection.show_on_homepage,
        sort_order: collection.sort_order,
      });

      setFeedback(`Collection ${action}d successfully.`);
      router.refresh();
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : `Unable to ${action} this collection.`,
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function toggleHomepageVisibility(collection: AdminCollection) {
    const nextVisibility = !collection.show_on_homepage;

    setFeedback("");
    setUpdatingId(collection.id);

    try {
      await updateAdminCollection(collection.id, {
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        is_active: collection.is_active,
        show_on_homepage: nextVisibility,
        sort_order: collection.sort_order,
      });

      setFeedback(
        nextVisibility
          ? `"${collection.name}" will appear on the homepage.`
          : `"${collection.name}" has been removed from homepage sections.`,
      );

      router.refresh();
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Unable to update homepage visibility.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleDelete(collection: AdminCollection) {
    const confirmed = window.confirm(
      `Delete "${collection.name}"?\n\nThis will remove its product assignments, but the products themselves will not be deleted.`,
    );

    if (!confirmed) return;

    setFeedback("");
    setDeletingId(collection.id);

    try {
      await deleteAdminCollection(collection.id);
      setFeedback("Collection deleted successfully.");
      router.refresh();
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Unable to delete this collection.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Total collections</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {collections.length}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Active collections</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Shown on homepage</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {homepageCount}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold">Store collections</h2>
              <p className="mt-1 text-sm text-muted">
                Group products into flexible storefront collections.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative w-full sm:min-w-64 lg:max-w-sm">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search collections..."
                  aria-label="Search collections"
                  className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted focus:border-primary"
                />
              </div>

              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <FolderPlus size={17} />
                Add collection
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <SlidersHorizontal size={16} className="mr-1 text-muted" />

            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  filter === item.value
                    ? "bg-primary text-white"
                    : "border border-border text-muted hover:bg-background hover:text-foreground"
                }`}
              >
                {item.label}
                <span className="ml-2 tabular-nums opacity-75">
                  {item.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className="flex items-center gap-2 border-b border-border px-5 py-3 text-sm text-muted"
          >
            {feedback.toLowerCase().includes("unable") ||
            feedback.toLowerCase().includes("error") ? (
              <XCircle size={16} className="shrink-0 text-red-500" />
            ) : (
              <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
            )}
            {feedback}
          </div>
        )}

        {filteredCollections.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-b border-border bg-background/60 text-xs text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Collection</th>
                  <th className="px-4 py-4 font-medium">URL slug</th>
                  <th className="px-4 py-4 font-medium">Products</th>
                  <th className="px-4 py-4 font-medium">Homepage</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filteredCollections.map((collection) => {
                  const isBusy =
                    updatingId === collection.id ||
                    deletingId === collection.id;

                  return (
                    <tr
                      key={collection.id}
                      className="transition-colors hover:bg-background/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background text-primary">
                            {collection.image ? (
                              <Image
                                src={getApiImageUrl(collection.image)}
                                alt={`${collection.name} collection`}
                                fill
                                unoptimized
                                sizes="44px"
                                className="object-cover"
                              />
                            ) : (
                              <Layers size={19} strokeWidth={1.7} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="max-w-[220px] truncate font-medium text-foreground">
                              {collection.name}
                            </p>
                            <p className="mt-1 text-xs text-muted">
                              ID: {collection.id} · Order: {collection.sort_order}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <span className="rounded-md bg-background px-2 py-1 font-mono text-xs text-muted">
                          {collection.slug}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <span className="font-medium tabular-nums">
                          {collection.product_count}
                        </span>
                        <span className="ml-1 text-xs text-muted">
                          {collection.product_count === 1 ? "product" : "products"}
                        </span>
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            void toggleHomepageVisibility(collection)
                          }
                          disabled={isBusy}
                          aria-label={`${collection.show_on_homepage ? "Remove" : "Show"} ${collection.name} ${collection.show_on_homepage ? "from" : "on"} homepage`}
                          title="Toggle homepage visibility"
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-2.5 py-2 text-xs text-muted transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
                        >
                          {isBusy ? (
                            <LoaderCircle size={15} className="animate-spin" />
                          ) : collection.show_on_homepage ? (
                            <CheckCircle2 size={15} className="text-emerald-500" />
                          ) : (
                            <XCircle size={15} />
                          )}
                          {collection.show_on_homepage ? "Visible" : "Hidden"}
                        </button>
                      </td>

                      <td className="px-4 py-4">
                        {collection.is_active ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
                            <CheckCircle2 size={13} />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-500">
                            <XCircle size={13} />
                            Inactive
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(collection)}
                            disabled={isBusy}
                            aria-label={`Edit ${collection.name}`}
                            title="Edit collection"
                            className="rounded-lg border border-border p-2 text-muted transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void toggleCollectionStatus(collection)
                            }
                            disabled={isBusy}
                            aria-label={`${collection.is_active ? "Deactivate" : "Activate"} ${collection.name}`}
                            title={
                              collection.is_active
                                ? "Deactivate collection"
                                : "Activate collection"
                            }
                            className="rounded-lg border border-border p-2 text-muted transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
                          >
                            {updatingId === collection.id ? (
                              <LoaderCircle size={16} className="animate-spin" />
                            ) : collection.is_active ? (
                              <ToggleRight
                                size={17}
                                className="text-emerald-500"
                              />
                            ) : (
                              <ToggleLeft size={17} className="text-muted" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDelete(collection)}
                            disabled={isBusy}
                            aria-label={`Delete ${collection.name}`}
                            title="Delete collection"
                            className="rounded-lg border border-border p-2 text-muted transition-colors hover:border-red-500/30 hover:bg-red-500/5 hover:text-red-500 disabled:opacity-50"
                          >
                            {deletingId === collection.id ? (
                              <LoaderCircle size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-background text-muted">
              <Layers size={25} />
            </div>

            <h3 className="mt-4 text-sm font-semibold">
              {collections.length === 0
                ? "No collections found"
                : "No matching collections"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted">
              {collections.length === 0
                ? "Create your first collection to start grouping products for your storefront."
                : "Try another search term or change the selected status filter."}
            </p>

            {collections.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <FolderPlus size={16} />
                Add collection
              </button>
            )}
          </div>
        )}
      </section>

      {showForm && (
        <CollectionFormModal
          collection={editingCollection}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
