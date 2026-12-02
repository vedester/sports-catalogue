"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { LoaderCircle, Save, Store, Trash2, Upload } from "lucide-react";

import { getApiImageUrl } from "@/lib/images";
import type { AdminStoreSettings } from "../../types/store-settings";

type StoreSettingsFormProps = {
  initialSettings: AdminStoreSettings;
};

const MAX_LOGO_SIZE = 5 * 1024 * 1024;

const inputClassName =
  "mt-2 h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary";

const textareaClassName =
  "mt-2 min-h-28 w-full resize-y rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary";

function getErrorMessage(data: unknown): string {
  if (!data || typeof data !== "object") {
    return "Unable to save store settings.";
  }

  if ("detail" in data && typeof data.detail === "string") {
    return data.detail;
  }

  return Object.entries(data)
    .map(([field, value]) => {
      const message = Array.isArray(value)
        ? value.join(" ")
        : typeof value === "string"
          ? value
          : JSON.stringify(value);

      return `${field}: ${message}`;
    })
    .join(" ");
}

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default function StoreSettingsForm({
  initialSettings,
}: StoreSettingsFormProps) {
  const [settings, setSettings] = useState(initialSettings);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoRemoved, setLogoRemoved] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(
    initialSettings.logo ? getApiImageUrl(initialSettings.logo) : null,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    return () => {
      if (logoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  function updateField<K extends keyof AdminStoreSettings>(
    field: K,
    value: AdminStoreSettings[K],
  ) {
    setSettings((current) => ({ ...current, [field]: value }));
    setError("");
    setSuccess("");
  }

  function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    if (file.size > MAX_LOGO_SIZE) {
      setError("The store logo must not exceed 5 MB.");
      return;
    }

    setLogoFile(file);
    setLogoRemoved(false);
    setLogoPreview(URL.createObjectURL(file));
    setError("");
    setSuccess("");
  }

  function handleRemoveLogo() {
  setLogoFile(null);
  setLogoPreview(null);
  setLogoRemoved(true);
  setError("");
  setSuccess("");
}

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!settings.store_name.trim()) {
      setError("Store name is required.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();

      formData.append("store_name", settings.store_name.trim());
      formData.append("tagline", settings.tagline);
      formData.append("description", settings.description);
      formData.append("email", settings.email);
      formData.append("phone", settings.phone);
      formData.append("whatsapp_number", settings.whatsapp_number);
      formData.append("address", settings.address);
      formData.append("city", settings.city);
      formData.append("country", settings.country);
      formData.append("currency_code", settings.currency_code.toUpperCase());
      formData.append("instagram_url", settings.instagram_url);
      formData.append("facebook_url", settings.facebook_url);
      formData.append("tiktok_url", settings.tiktok_url);
      formData.append("announcement_text", settings.announcement_text);
      formData.append(
        "announcement_is_active",
        String(settings.announcement_is_active),
      );

      if (logoFile) {
        formData.append("logo", logoFile);
      } else if (logoRemoved) {
        formData.append("remove_logo", "true");
      }

      const response = await fetch("/api/admin/settings/", {
        method: "PATCH",
        headers: { Accept: "application/json" },
        body: formData,
      });

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null);
        throw new Error(getErrorMessage(data));
      }

      const updatedSettings =
        (await response.json()) as AdminStoreSettings;

      setSettings(updatedSettings);
      setLogoFile(null);
      setLogoRemoved(false);
      setLogoPreview(
        updatedSettings.logo
          ? getApiImageUrl(updatedSettings.logo)
          : null,
      );
      setSuccess("Store settings have been saved.");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to save store settings.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <SettingsSection
        title="Store identity"
        description="Set the name and basic information displayed across your storefront."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Store name <span className="text-primary">*</span>
            <input
              required
              maxLength={150}
              value={settings.store_name}
              onChange={(event) =>
                updateField("store_name", event.target.value)
              }
              className={inputClassName}
              placeholder="Sports Catalogue"
            />
          </label>

          <label className="block text-sm font-medium">
            Tagline
            <input
              maxLength={255}
              value={settings.tagline}
              onChange={(event) => updateField("tagline", event.target.value)}
              className={inputClassName}
              placeholder="Your sports essentials store"
            />
          </label>
        </div>

        <label className="mt-5 block text-sm font-medium">
          Store description
          <textarea
            value={settings.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            className={textareaClassName}
            placeholder="Describe your store..."
          />
        </label>

        <div className="mt-5">
          <p className="text-sm font-medium">Store logo</p>
          <p className="mt-1 text-xs text-muted">
            Choose an image file up to 5 MB.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <div className="relative flex size-24 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
              {logoPreview ? (
                <Image
                  src={logoPreview}
                  alt="Store logo preview"
                  fill
                  unoptimized
                  sizes="96px"
                  className="object-contain p-2"
                />
              ) : (
                <Store className="text-muted" size={28} />
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium transition-colors hover:bg-surface">
                <Upload size={16} />
                Choose logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="sr-only"
                />
              </label>

              {logoPreview && (
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Remove logo
                </button>
              )}
            </div>

            {logoFile && (
              <p className="max-w-xs truncate text-xs text-muted">
                Selected: {logoFile.name}
              </p>
            )}

            {logoRemoved && (
              <p className="text-xs text-muted">
                Logo removal is pending. Save settings to confirm.
              </p>
            )}
            {logoFile && (
              <p className="max-w-xs truncate text-xs text-muted">
                Selected: {logoFile.name}
              </p>
            )}
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Contact information"
        description="Contact details customers can use to reach your store."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Email address
            <input
              type="email"
              value={settings.email}
              onChange={(event) => updateField("email", event.target.value)}
              className={inputClassName}
              placeholder="hello@example.com"
            />
          </label>

          <label className="block text-sm font-medium">
            Phone number
            <input
              type="tel"
              value={settings.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              className={inputClassName}
              placeholder="+254..."
            />
          </label>

          <label className="block text-sm font-medium sm:col-span-2">
            WhatsApp number
            <input
              type="tel"
              value={settings.whatsapp_number}
              onChange={(event) =>
                updateField("whatsapp_number", event.target.value)
              }
              className={inputClassName}
              placeholder="2547..."
            />
            <span className="mt-1 block text-xs font-normal text-muted">
              Use the international format, without spaces or the plus sign.
            </span>
          </label>

          <label className="block text-sm font-medium sm:col-span-2">
            Street address
            <input
              value={settings.address}
              onChange={(event) => updateField("address", event.target.value)}
              className={inputClassName}
              placeholder="Building, street or area"
            />
          </label>

          <label className="block text-sm font-medium">
            City
            <input
              value={settings.city}
              onChange={(event) => updateField("city", event.target.value)}
              className={inputClassName}
              placeholder="Nairobi"
            />
          </label>

          <label className="block text-sm font-medium">
            Country
            <input
              value={settings.country}
              onChange={(event) => updateField("country", event.target.value)}
              className={inputClassName}
              placeholder="Kenya"
            />
          </label>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Regional preferences"
        description="Set the currency used for displaying product prices."
      >
        <div className="max-w-sm">
          <label className="block text-sm font-medium">
            Currency code
            <input
              required
              minLength={3}
              maxLength={3}
              value={settings.currency_code}
              onChange={(event) =>
                updateField("currency_code", event.target.value.toUpperCase())
              }
              className={inputClassName}
              placeholder="KES"
            />
            <span className="mt-1 block text-xs font-normal text-muted">
              Use a three-letter currency code, such as KES, USD or EUR.
            </span>
          </label>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Social media"
        description="Add links to your store's official social media pages."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Instagram URL
            <input
              type="url"
              value={settings.instagram_url}
              onChange={(event) =>
                updateField("instagram_url", event.target.value)
              }
              className={inputClassName}
              placeholder="https://instagram.com/..."
            />
          </label>

          <label className="block text-sm font-medium">
            Facebook URL
            <input
              type="url"
              value={settings.facebook_url}
              onChange={(event) =>
                updateField("facebook_url", event.target.value)
              }
              className={inputClassName}
              placeholder="https://facebook.com/..."
            />
          </label>

          <label className="block text-sm font-medium sm:col-span-2">
            TikTok URL
            <input
              type="url"
              value={settings.tiktok_url}
              onChange={(event) =>
                updateField("tiktok_url", event.target.value)
              }
              className={inputClassName}
              placeholder="https://tiktok.com/@..."
            />
          </label>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Store announcement"
        description="Control the announcement displayed at the top of the storefront."
      >
        <label className="block text-sm font-medium">
          Announcement text
          <input
            maxLength={255}
            value={settings.announcement_text}
            onChange={(event) =>
              updateField("announcement_text", event.target.value)
            }
            className={inputClassName}
            placeholder="Discover your next favourite sports essential."
          />
        </label>

        <label className="mt-5 flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={settings.announcement_is_active}
            onChange={(event) =>
              updateField("announcement_is_active", event.target.checked)
            }
            className="size-4 accent-primary"
          />
          <span className="text-sm font-medium">
            Display announcement on the storefront
          </span>
        </label>
      </SettingsSection>

      {(error || success) && (
        <div
          role={error ? "alert" : "status"}
          className={
            error
              ? "rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-500"
              : "rounded-lg border border-green-500/20 bg-green-500/5 px-4 py-3 text-sm text-green-600"
          }
        >
          {error || success}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Saving settings..." : "Save settings"}
        </button>
      </div>
    </form>
  );
}
