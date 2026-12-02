// frontend/src/app/%28admin%29/admin/%28workspace%29/brands/page.tsx


import { Suspense } from "react";
import { Tag } from "lucide-react";

import { BrandList } from "@/features/admin/components/brands/brand-list";
import { getAdminBrands } from "@/features/admin/services/brand-service";

async function BrandsContent() {
  let brands: Awaited<ReturnType<typeof getAdminBrands>> | null = null;
  let hasError = false;

  try {
    brands = await getAdminBrands();
  } catch {
    hasError = true;
  }

  if (hasError || brands === null) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <div className="flex items-center gap-3">
          <Tag size={20} className="text-red-500" />
          <h2 className="font-medium">Unable to load brands</h2>
        </div>

        <p className="mt-2 text-sm text-muted">
          The brand management API could not be reached or did not
          authorize the request. Check that Django is running and your
          administrator session is valid, then refresh this page.
        </p>
      </div>
    );
  }

  return <BrandList brands={brands} />;
}

function BrandsLoading() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <p className="text-sm text-muted">Loading brands...</p>
    </div>
  );
}

export default function AdminBrandsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Store management
        </p>

        <h1 className="mt-2 text-2xl font-semibold">Brands</h1>

        <p className="mt-2 text-sm text-muted">
          Create and manage the brands associated with your sports products.
        </p>
      </div>

      <Suspense fallback={<BrandsLoading />}>
        <BrandsContent />
      </Suspense>
    </div>
  );
}
