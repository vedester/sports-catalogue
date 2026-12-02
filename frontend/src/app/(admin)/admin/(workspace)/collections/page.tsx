import { Suspense } from "react";
import { Layers } from "lucide-react";

import CollectionList from "@/features/admin/components/collections/collection-list";
import { getAdminCollections } from "@/features/admin/services/collection-service";

async function CollectionsContent() {
  let collections: Awaited<ReturnType<typeof getAdminCollections>> | null =
    null;
  let hasError = false;

  try {
    collections = await getAdminCollections();
  } catch {
    hasError = true;
  }

  if (hasError || collections === null) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <div className="flex items-center gap-3">
          <Layers size={20} className="text-red-500" />
          <h2 className="font-medium">Unable to load collections</h2>
        </div>
        <p className="mt-2 text-sm text-muted">
          The collection management API could not be reached or did not
          authorize the request. Check that Django is running and your
          administrator session is valid, then refresh this page.
        </p>
      </div>
    );
  }

  return <CollectionList collections={collections} />;
}

function CollectionsLoading() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <p className="text-sm text-muted">Loading collections...</p>
    </div>
  );
}

export default function AdminCollectionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Store management
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Collections</h1>
        <p className="mt-2 text-sm text-muted">
          Create and manage product collections for different storefront
          sections and shopping experiences.
        </p>
      </div>

      <Suspense fallback={<CollectionsLoading />}>
        <CollectionsContent />
      </Suspense>
    </div>
  );
}
