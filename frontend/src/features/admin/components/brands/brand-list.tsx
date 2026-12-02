

"use client";

import { BrandFormModal } from "./brand-form-modal";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  CircleOff,
  Edit,
  LoaderCircle,
  Plus,
  Search,
  Tag,
  XCircle,
} from "lucide-react";

import type { AdminBrand } from "../../types/brand";
import type { BrandFormValues } from "../../types/brand";

type BrandListProps = {
  brands: AdminBrand[];
};

type StatusFilter = "all" | "active" | "inactive";

export function BrandList({ brands: initialBrands }: BrandListProps) {
  const [brands, setBrands] = useState(initialBrands);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingBrand, setEditingBrand] = useState<AdminBrand | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const activeCount = brands.filter((brand) => brand.is_active).length;
  const inactiveCount = brands.length - activeCount;

  const filteredBrands = useMemo(() => {
    const query = search.trim().toLowerCase();

    return brands.filter((brand) => {
      const matchesSearch =
        !query ||
        brand.name.toLowerCase().includes(query) ||
        brand.slug.toLowerCase().includes(query) ||
        brand.description.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && brand.is_active) ||
        (statusFilter === "inactive" && !brand.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [brands, search, statusFilter]);

  function openCreateForm() {
    setEditingBrand(null);
    setShowForm(true);
    setFeedback(null);
  }

  function openEditForm(brand: AdminBrand) {
    setEditingBrand(brand);
    setShowForm(true);
    setFeedback(null);
  }

  async function handleSubmit(values: BrandFormValues) {
    const isEditing = editingBrand !== null;
    const endpoint = isEditing
      ? `/api/admin/brands/${editingBrand.id}`
      : "/api/admin/brands";

    try {
      const response = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(values),
      });

      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data &&
          typeof data === "object" &&
          "detail" in data &&
          typeof data.detail === "string"
            ? data.detail
            : "Unable to save the brand. Please check the information and try again.";

        throw new Error(message);
      }

      const savedBrand = data as AdminBrand;

      setBrands((current) => {
        if (isEditing) {
          return current.map((brand) =>
            brand.id === savedBrand.id ? savedBrand : brand,
          );
        }

        return [...current, savedBrand].sort((a, b) =>
          a.name.localeCompare(b.name),
        );
      });

      setShowForm(false);
      setEditingBrand(null);
      setFeedback({
        type: "success",
        message: isEditing
          ? "Brand updated successfully."
          : "Brand created successfully.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
      });
    }
  }

  async function toggleBrandStatus(brand: AdminBrand) {
    setUpdatingId(brand.id);
    setFeedback(null);

    try {
      const response = await fetch(`/api/admin/brands/${brand.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          is_active: !brand.is_active,
        }),
      });

      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error("Unable to update the brand status.");
      }

      const updatedBrand = data as AdminBrand;

      setBrands((current) =>
        current.map((item) =>
          item.id === updatedBrand.id ? updatedBrand : item,
        ),
      );

      setFeedback({
        type: "success",
        message: `${updatedBrand.name} ${
          updatedBrand.is_active ? "activated" : "deactivated"
        } successfully.`,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Unable to update the brand status.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Total brands</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {brands.length}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Active brands</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Inactive brands</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {inactiveCount}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Product brands</h2>
            <p className="mt-1 text-sm text-muted">
              Manage the brands available in your product catalogue.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600"
          >
            <Plus size={17} />
            Add brand
          </button>
        </div>

        <div className="flex flex-col gap-4 border-b border-border p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search brands..."
              className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-orange-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", `All (${brands.length})`],
                ["active", `Active (${activeCount})`],
                ["inactive", `Inactive (${inactiveCount})`],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatusFilter(value)}
                className={`rounded-lg border px-3 py-2 text-sm transition ${
                  statusFilter === value
                    ? "border-orange-500 bg-orange-500/10 text-orange-600"
                    : "border-border text-muted hover:bg-muted/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`flex items-start gap-2 border-b border-border px-5 py-3 text-sm ${
              feedback.type === "success"
                ? "text-green-600"
                : "text-red-500"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
            ) : (
              <XCircle size={17} className="mt-0.5 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border bg-muted/5 text-muted">
              <tr>
                <th className="px-5 py-4 font-medium">Brand</th>
                <th className="px-5 py-4 font-medium">URL slug</th>
                <th className="px-5 py-4 font-medium">Description</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {filteredBrands.map((brand) => (
                <tr key={brand.id} className="transition hover:bg-muted/5">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted/10">
                        <Tag size={18} className="text-muted" />
                      </div>
                      <div>
                        <p className="font-medium">{brand.name}</p>
                        <p className="mt-1 text-xs text-muted">
                          ID: {brand.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-muted">{brand.slug}</td>

                  <td className="max-w-xs px-5 py-4 text-muted">
                    <p className="line-clamp-2">
                      {brand.description || "No description provided"}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${
                        brand.is_active
                          ? "bg-green-500/10 text-green-600"
                          : "bg-muted/10 text-muted"
                      }`}
                    >
                      {brand.is_active ? (
                        <CheckCircle2 size={13} />
                      ) : (
                        <CircleOff size={13} />
                      )}
                      {brand.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditForm(brand)}
                        aria-label={`Edit ${brand.name}`}
                        className="rounded-lg border border-border p-2 transition hover:bg-muted/10"
                      >
                        <Edit size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleBrandStatus(brand)}
                        disabled={updatingId === brand.id}
                        aria-label={`${
                          brand.is_active ? "Deactivate" : "Activate"
                        } ${brand.name}`}
                        className="rounded-lg border border-border p-2 transition hover:bg-muted/10 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingId === brand.id ? (
                          <LoaderCircle size={16} className="animate-spin" />
                        ) : brand.is_active ? (
                          <CircleOff size={16} />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredBrands.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <Tag size={28} className="mx-auto text-muted" />
                    <p className="mt-3 font-medium">No brands found</p>
                    <p className="mt-1 text-sm text-muted">
                      {search || statusFilter !== "all"
                        ? "Try changing your search or status filter."
                        : "Add your first brand to get started."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-border px-5 py-3 text-xs text-muted">
          Showing {filteredBrands.length} of {brands.length} brands
        </div>
      </section>

      {showForm && (
        <BrandFormModal
          brand={editingBrand}
          onClose={() => {
            setShowForm(false);
            setEditingBrand(null);
          }}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
