import MediaLibrary from "@/features/admin/components/media/media-library";

export default function AdminMediaPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Store management
        </p>

        <h1 className="mt-2 text-2xl font-semibold">
          Media library
        </h1>

        <p className="mt-2 text-sm text-muted">
          View and find images used across your products, categories and collections.
        </p>
      </div>

      <MediaLibrary />
    </div>
  );
}
