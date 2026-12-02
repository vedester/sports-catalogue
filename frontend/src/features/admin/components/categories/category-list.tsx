// features/admin/components/categories/category-list.tsx
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getApiImageUrl } from "@/lib/images";
import {
  CheckCircle2,
  Folder,
  FolderPlus,
  LoaderCircle,
  Pencil,
  Search,
  SlidersHorizontal,
  ToggleLeft,
  ToggleRight,
  XCircle,
} from "lucide-react";

import type { AdminCategory } from "../../types/category";
import CategoryFormModal from "./category-form-modal";

type CategoryFilter = "all" | "active" | "inactive";

export default function CategoryList({
  categories,
}: {
  categories: AdminCategory[];
}) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(
    null,
  );
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    return categories.filter((category) => {
      const matchesSearch =
        !query ||
        category.name.toLowerCase().includes(query) ||
        category.slug.toLowerCase().includes(query) ||
        category.description.toLowerCase().includes(query);

      const matchesStatus =
        filter === "all" ||
        (filter === "active" && category.is_active) ||
        (filter === "inactive" && !category.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, filter]);

  const activeCount = categories.filter(
    (category) => category.is_active,
  ).length;

  const inactiveCount = categories.length - activeCount;

  const filters: {
    label: string;
    value: CategoryFilter;
    count: number;
  }[] = [
    { label: "All categories", value: "all", count: categories.length },
    { label: "Active", value: "active", count: activeCount },
    { label: "Inactive", value: "inactive", count: inactiveCount },
  ];

  function openCreateForm() {
    setFeedback("");
    setEditingCategory(null);
    setShowForm(true);
  }

  function openEditForm(category: AdminCategory) {
    setFeedback("");
    setEditingCategory(category);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingCategory(null);
  }

  function handleSaved() {
    closeForm();
    setFeedback("Category saved successfully.");
    router.refresh();
  }

  async function toggleCategory(category: AdminCategory) {
    const nextStatus = !category.is_active;
    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${category.name}"?`,
    );

    if (!confirmed) {
      return;
    }

    setFeedback("");
    setUpdatingId(category.id);

    try {
      const response = await fetch(`/api/admin/categories/${category.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ is_active: nextStatus }),
      });

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null);

        let message = `Unable to ${action} this category.`;

        if (
          data &&
          typeof data === "object" &&
          "detail" in data &&
          typeof data.detail === "string"
        ) {
          message = data.detail;
        }

        throw new Error(message);
      }

      setFeedback(`Category ${action}d successfully.`);
      router.refresh();
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : `Unable to ${action} this category.`,
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Total categories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {categories.length}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Active categories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Inactive categories</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {inactiveCount}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold">Product categories</h2>
              <p className="mt-1 text-sm text-muted">
                Organise products into clear storefront categories.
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
                  placeholder="Search categories..."
                  aria-label="Search categories"
                  className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted focus:border-primary"
                />
              </div>

              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <FolderPlus size={17} />
                Add category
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
            {feedback.toLowerCase().includes("unable") ? (
              <XCircle size={16} className="shrink-0 text-red-500" />
            ) : (
              <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
            )}
            {feedback}
          </div>
        )}

        {filteredCategories.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border bg-background/60 text-xs text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-4 py-4 font-medium">URL slug</th>
                  <th className="px-4 py-4 font-medium">Description</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filteredCategories.map((category) => (
                  <tr
                    key={category.id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-background text-primary">
                          {category.image ? (
                            <Image
                              src={getApiImageUrl(category.image)}
                              alt={`${category.name} category`}
                              fill
                              unoptimized
                              sizes="40px"
                              className="object-cover"
                            />
                          ) : (
                            <Folder size={18} strokeWidth={1.7} />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate font-medium text-foreground">
                            {category.name}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            ID: {category.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-md bg-background px-2 py-1 font-mono text-xs text-muted">
                        {category.slug}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <p className="max-w-[240px] truncate text-muted">
                        {category.description || "No description"}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      {category.is_active ? (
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
                          onClick={() => openEditForm(category)}
                          aria-label={`Edit ${category.name}`}
                          title="Edit category"
                          className="rounded-lg border border-border p-2 text-muted transition-colors hover:bg-background hover:text-foreground"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleCategory(category)}
                          disabled={updatingId === category.id}
                          aria-label={`${category.is_active ? "Deactivate" : "Activate"} ${category.name}`}
                          title={
                            category.is_active
                              ? "Deactivate category"
                              : "Activate category"
                          }
                          className="rounded-lg border border-border p-2 text-muted transition-colors hover:bg-background hover:text-foreground disabled:opacity-50"
                        >
                          {updatingId === category.id ? (
                            <LoaderCircle size={16} className="animate-spin" />
                          ) : category.is_active ? (
                            <ToggleRight
                              size={17}
                              className="text-emerald-500"
                            />
                          ) : (
                            <ToggleLeft size={17} className="text-muted" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-background text-muted">
              <Folder size={25} />
            </div>

            <h3 className="mt-4 text-sm font-semibold">
              {categories.length === 0
                ? "No categories found"
                : "No matching categories"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted">
              {categories.length === 0
                ? "Create your first category to organise the products in your catalogue."
                : "Try a different search term or change the status filter."}
            </p>

            {categories.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <FolderPlus size={16} />
                Add category
              </button>
            )}
          </div>
        )}
      </section>

      {showForm && (
        <CategoryFormModal
          category={editingCategory}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
