
import { Suspense } from "react";
import { Package } from "lucide-react";

import ProductList from "@/features/admin/components/products/product-list";
import { getAdminProducts } from "@/features/admin/services/product-service";

async function ProductsContent() {
  let products: Awaited<ReturnType<typeof getAdminProducts>> | null = null;
  let hasError = false;

  try {
    products = await getAdminProducts();
  } catch {
    hasError = true;
  }

  if (hasError || products === null) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
        <div className="flex items-center gap-3">
          <Package size={20} className="text-red-500" />
          <h2 className="font-medium">Unable to load products</h2>
        </div>
        <p className="mt-2 text-sm text-muted">
          The product management API could not be reached or did not
          authorize the request. Check that Django is running and your
          administrator session is valid, then refresh this page.
        </p>
      </div>
    );
  }

  return <ProductList products={products} />;
}

function ProductsLoading() {
  return (
    <div className="rounded-xl border border-border bg-surface p-6">
      <p className="text-sm text-muted">Loading products...</p>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Store management
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Products</h1>
        <p className="mt-2 text-sm text-muted">
          View and manage the products in your sports catalogue.
        </p>
      </div>

      <Suspense fallback={<ProductsLoading />}>
        <ProductsContent />
      </Suspense>
    </div>
  );
}
