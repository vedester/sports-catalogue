"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CalendarDays,
  Folder,
  Images,
  Layers3,
  LoaderCircle,
  Package,
  RefreshCw,
  Search,
} from "lucide-react";

import { getApiImageUrl } from "@/lib/images";
import { getAdminMedia } from "../../services/media-service";
import type {
  AdminMediaItem,
  AdminMediaType,
} from "../../types/media";

type MediaFilter = "all" | AdminMediaType;

const dateFormatter = new Intl.DateTimeFormat("en-KE", {
  dateStyle: "medium",
});

const mediaTypeConfig: Record<
  AdminMediaType,
  { label: string; pluralLabel: string }
> = {
  product: {
    label: "Product",
    pluralLabel: "Product images",
  },
  category: {
    label: "Category",
    pluralLabel: "Category images",
  },
  collection: {
    label: "Collection",
    pluralLabel: "Collection images",
  },
};

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return dateFormatter.format(date);
}

function MediaTypeIcon({ type }: { type: AdminMediaType }) {
  switch (type) {
    case "product":
      return <Package size={14} />;
    case "category":
      return <Folder size={14} />;
    case "collection":
      return <Layers3 size={14} />;
  }
}

function MediaCard({ item }: { item: AdminMediaItem }) {
  const imageUrl = getApiImageUrl(item.image);

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-primary/40">
      <div className="relative aspect-square overflow-hidden bg-background">
        <Image
          src={imageUrl}
          alt={item.alt_text || item.owner_name}
          fill
          unoptimized
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute left-3 top-3">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/65 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
            <MediaTypeIcon type={item.type} />
            {mediaTypeConfig[item.type].label}
          </span>
        </div>

        {item.is_primary && (
          <div className="absolute right-3 top-3">
            <span className="rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-white">
              Primary
            </span>
          </div>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {item.owner_name}
          </p>

          <p className="mt-1 truncate text-xs text-muted">
            {item.alt_text || "No alternative text"}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
          <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
            <CalendarDays size={13} className="shrink-0" />
            <span className="truncate">
              {formatDate(item.created_at)}
            </span>
          </div>

          <span className="shrink-0 text-[11px] text-muted">
            ID: {item.owner_id}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function MediaLibrary() {
  const [media, setMedia] = useState<AdminMediaItem[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<MediaFilter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadMedia() {
      setLoading(true);
      setError("");

      try {
        const data = await getAdminMedia();

        if (!cancelled) {
          setMedia(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load the media library.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadMedia();

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const productCount = media.filter(
    (item) => item.type === "product",
  ).length;

  const categoryCount = media.filter(
    (item) => item.type === "category",
  ).length;

  const collectionCount = media.filter(
    (item) => item.type === "collection",
  ).length;

  const filteredMedia = useMemo(() => {
    const query = search.trim().toLowerCase();

    return media.filter((item) => {
      const matchesType =
        filter === "all" || item.type === filter;

      const matchesSearch =
        !query ||
        item.owner_name.toLowerCase().includes(query) ||
        item.owner_slug.toLowerCase().includes(query) ||
        item.alt_text.toLowerCase().includes(query) ||
        item.id.toLowerCase().includes(query);

      return matchesType && matchesSearch;
    });
  }, [media, search, filter]);

  const filters: {
    label: string;
    value: MediaFilter;
    count: number;
  }[] = [
    { label: "All media", value: "all", count: media.length },
    {
      label: "Products",
      value: "product",
      count: productCount,
    },
    {
      label: "Categories",
      value: "category",
      count: categoryCount,
    },
    {
      label: "Collections",
      value: "collection",
      count: collectionCount,
    },
  ];

  const overview = [
    {
      label: "Total media files",
      count: media.length,
      icon: Images,
    },
    {
      label: "Product images",
      count: productCount,
      icon: Package,
    },
    {
      label: "Category images",
      count: categoryCount,
      icon: Folder,
    },
    {
      label: "Collection images",
      count: collectionCount,
      icon: Layers3,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {overview.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-border bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted">{item.label}</p>
                <Icon size={18} className="shrink-0 text-muted" />
              </div>

              <p className="mt-3 text-2xl font-semibold tabular-nums">
                {item.count}
              </p>
            </div>
          );
        })}
      </div>

      {/* Library */}
      <section className="overflow-hidden rounded-xl border border-border bg-surface">
        <div className="border-b border-border p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-semibold">Media library</h2>
              <p className="mt-1 text-sm text-muted">
                Browse and find images attached to products, categories and
                collections.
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
                  placeholder="Search media..."
                  aria-label="Search media"
                  className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm outline-none transition-colors placeholder:text-muted focus:border-primary"
                />
              </div>

              <button
                type="button"
                onClick={() => setReloadToken((current) => current + 1)}
                disabled={loading}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-medium transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <RefreshCw size={16} />
                )}
                Refresh
              </button>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Images size={16} className="mr-1 text-muted" />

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

        {/* Error state */}
        {error && (
          <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle size={19} className="shrink-0 text-red-500" />
              <div>
                <p className="text-sm font-medium">
                  Unable to load media
                </p>
                <p className="mt-1 text-sm text-muted">{error}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReloadToken((current) => current + 1)}
              className="h-10 shrink-0 rounded-lg border border-border px-4 text-sm font-medium hover:bg-background"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-8">
            <LoaderCircle
              size={28}
              className="animate-spin text-primary"
            />
            <p className="text-sm text-muted">
              Loading your media library...
            </p>
          </div>
        )}

        {/* Image grid */}
        {!loading && !error && filteredMedia.length > 0 && (
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filteredMedia.map((item) => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>

            <div className="mt-5 border-t border-border pt-4">
              <p className="text-xs text-muted">
                Showing {filteredMedia.length} of {media.length} media files
              </p>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredMedia.length === 0 && (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-background">
              <Images size={25} className="text-muted" />
            </div>

            <h3 className="mt-4 text-base font-semibold">
              {media.length === 0
                ? "Your media library is empty"
                : "No matching images found"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted">
              {media.length === 0
                ? "Images attached to your products, categories and collections will appear here."
                : "Try another search term or select a different media filter."}
            </p>

            {media.length > 0 && (search || filter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-4 text-sm font-medium text-primary hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
