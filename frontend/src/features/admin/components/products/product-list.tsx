"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  Search,
  SlidersHorizontal,
  Star,
  Eye,
  EyeOff,
  Plus,
  Pencil,
  Trash2,
  LoaderCircle,
} from "lucide-react";

import type { AdminProduct } from "../../types/product";
import ProductFormModal from "./product-form-modal";

type ProductFilter = "all" | "published" | "draft";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 2,
});

function formatPrice(price: string | number): string {
  return currencyFormatter.format(Number(price));
}

export default function ProductList({
  products,
}: {
  products: AdminProduct[];
}) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ProductFilter>("all");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<AdminProduct | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        (product.sku ?? "").toLowerCase().includes(query) ||
        product.category.name.toLowerCase().includes(query) ||
        (product.brand?.name ?? "").toLowerCase().includes(query);

      const matchesStatus =
        filter === "all" ||
        (filter === "published" && product.is_published) ||
        (filter === "draft" && !product.is_published);

      return matchesSearch && matchesStatus;
    });
  }, [products, search, filter]);

  const publishedCount = products.filter(
    (product) => product.is_published,
  ).length;

  const draftCount = products.length - publishedCount;

  const filters: {
    label: string;
    value: ProductFilter;
    count: number;
  }[] = [
    { label: "All products", value: "all", count: products.length },
    { label: "Published", value: "published", count: publishedCount },
    { label: "Drafts", value: "draft", count: draftCount },
  ];

  function openCreateForm() {
    setFeedback("");
    setEditingProduct(null);
    setShowForm(true);
  }

  function openEditForm(product: AdminProduct) {
    setFeedback("");
    setEditingProduct(product);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingProduct(null);
  }

  function handleSaved() {
    closeForm();
    setFeedback("Product saved successfully.");
    router.refresh();
  }

  async function handleDelete(product: AdminProduct) {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setFeedback("");
    setDeletingId(product.id);

    try {
      const response = await fetch(
        `/api/admin/products/${product.id}`,
        { method: "DELETE" },
      );

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null);

        let message = "Unable to delete this product.";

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

      setFeedback("Product deleted successfully.");
      router.refresh();
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Unable to delete this product.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Total products</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {products.length}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Published products</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">Draft products</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {draftCount}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold">
                Product catalogue
              </h2>
              <p className="mt-1 text-sm text-muted">
                Add, edit and manage the products available in your store.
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
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted focus:border-primary"
                />
              </div>

              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-opacity hover:opacity-90"
              >
                <Plus size={17} />
                Add product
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
            className="border-b border-border px-5 py-3 text-sm text-muted"
          >
            {feedback}
          </div>
        )}

        {filteredProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-border bg-background/60 text-xs text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Product</th>
                  <th className="px-4 py-4 font-medium">Category</th>
                  <th className="px-4 py-4 font-medium">Brand</th>
                  <th className="px-4 py-4 font-medium">Price</th>
                  <th className="px-4 py-4 font-medium">Variants</th>
                  <th className="px-4 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition-colors hover:bg-background/60"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-primary">
                          <Package size={19} strokeWidth={1.7} />
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[230px] truncate font-medium text-foreground">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            SKU: {product.sku || "Not assigned"}
                          </p>

                          {product.is_featured && (
                            <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-500">
                              <Star size={11} />
                              Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-muted">
                      {product.category.name}
                    </td>

                    <td className="px-4 py-4 text-muted">
                      {product.brand?.name ?? "—"}
                    </td>

                    <td className="px-4 py-4 font-medium tabular-nums">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-4 py-4 text-muted tabular-nums">
                      {product.variants.length}
                    </td>

                    <td className="px-4 py-4">
                      {product.is_published ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-500">
                          <Eye size={13} />
                          Published
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-500">
                          <EyeOff size={13} />
                          Draft
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(product)}
                          aria-label={`Edit ${product.name}`}
                          title="Edit product"
                          className="rounded-lg border border-border p-2 text-muted transition-colors hover:bg-background hover:text-foreground"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDelete(product)}
                          disabled={deletingId === product.id}
                          aria-label={`Delete ${product.name}`}
                          title="Delete product"
                          className="rounded-lg border border-border p-2 text-red-500 transition-colors hover:bg-red-500/10 disabled:opacity-50"
                        >
                          {deletingId === product.id ? (
                            <LoaderCircle
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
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
              <Package size={25} />
            </div>

            <h3 className="mt-4 text-sm font-semibold">
              {products.length === 0
                ? "No products found"
                : "No matching products"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted">
              {products.length === 0
                ? "Add your first product to start building your catalogue."
                : "Try a different search term or change the publication filter."}
            </p>

            {products.length === 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white"
              >
                <Plus size={16} />
                Add your first product
              </button>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-border px-5 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            Showing {filteredProducts.length} of {products.length} products
          </p>
          <p>Data retrieved from your Django management API</p>
        </div>
      </section>

      {showForm && (
        <ProductFormModal
          key={editingProduct?.id ?? "new-product"}
          product={editingProduct}
          onClose={closeForm}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
