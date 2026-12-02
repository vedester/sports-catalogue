import { Settings } from "lucide-react";

import StoreSettingsForm from "@/features/admin/components/settings/store-settings-form";
import { getAdminStoreSettings } from "@/features/admin/services/store-settings-service";

export default async function AdminStoreSettingsPage() {
  let settings;

  try {
    settings = await getAdminStoreSettings();
  } catch {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Store management
          </p>
          <h1 className="mt-2 text-2xl font-semibold">Store settings</h1>
          <p className="mt-2 text-sm text-muted">
            Manage your store identity, contact details and storefront
            announcement.
          </p>
        </div>

        <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
          <div className="flex items-center gap-3">
            <Settings size={20} className="text-red-500" />
            <h2 className="font-medium">Unable to load store settings</h2>
          </div>
          <p className="mt-2 text-sm text-muted">
            The store settings API could not be reached or did not authorize
            the request. Check that Django is running and your administrator
            session is valid, then refresh this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          Store management
        </p>
        <h1 className="mt-2 text-2xl font-semibold">Store settings</h1>
        <p className="mt-2 text-sm text-muted">
          Manage your store identity, contact details and storefront
          announcement.
        </p>
      </div>

      <StoreSettingsForm initialSettings={settings} />
    </div>
  );
}
