
import { Suspense } from "react";
import { Folder } from "lucide-react";

import CategoryList from "@/features/admin/components/categories/category-list";
import { getAdminCategories } from "@/features/admin/services/category-service";

async function CategoriesContent() {
  let categories: Awaited<ReturnType<typeof getAdminCategories>> | null = null;
  let hasError = false;

  try {
    categories = await getAdminCategories();
  } catch {
    hasError = true;
  }

  if (hasError || categories === null) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <div className="flex items-center gap-3">
          <Folder size={20} className="text-red-500" />
          <h2 className="font-medium">Unable to load categories</h2>
        </div>
        <p className="mt-2 text-sm text-muted">
          The category management API could not be reached or did not
          authorize the request. Check that Django is running and your
          administrator session is valid, then refresh this page.
        </p>
      </div>
    );
  }

  return <CategoryList categories={categories} />;
}

function CategoriesLoading() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <p className="text-sm text-muted">Loading categories...</p>
    </div>
  );
}

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Store management
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Categories</h1>
        <p className="mt-2 text-sm text-muted">
          Create and manage the categories used to organise your sports catalogue.
        </p>
      </div>

      <Suspense fallback={<CategoriesLoading />}>
        <CategoriesContent />
      </Suspense>
    </div>
  );
}
