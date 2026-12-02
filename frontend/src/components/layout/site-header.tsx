import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";

import ThemeToggle from "@/components/ui/theme-toggle";
import { getApiImageUrl } from "@/lib/images";
import type {
  StorefrontLink,
  StorefrontSettings,
} from "@/features/store/types/storefront-settings";

type SiteHeaderProps = {
  settings: StorefrontSettings;
};

function isSafeHref(href: string): boolean {
  return (
    (href.startsWith("/") && !href.startsWith("//")) ||
    /^https:\/\/[^\s]+$/i.test(href)
  );
}

function NavigationLink({
  item,
  mobile = false,
}: {
  item: StorefrontLink;
  mobile?: boolean;
}) {
  if (!item.is_visible || !isSafeHref(item.href)) {
    return null;
  }

  const external = /^https:\/\//i.test(item.href);

  return (
    <Link
      href={item.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={
        mobile
          ? "block rounded-lg px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-background hover:text-primary"
          : "text-base font-medium text-muted transition-colors duration-200 hover:text-foreground"
      }
    >
      {item.label}
    </Link>
  );
}

export default function SiteHeader({ settings }: SiteHeaderProps) {
  const navigation = [...(settings.header_navigation || [])]
    .filter((item) => item.is_visible && isSafeHref(item.href))
    .sort((a, b) => a.sort_order - b.sort_order);

  const logoUrl = settings.logo
    ? getApiImageUrl(settings.logo)
    : null;

  const showAnnouncement =
    settings.announcement_is_active &&
    Boolean(settings.announcement_text.trim());

  const showCta =
    settings.header_cta_is_active &&
    Boolean(settings.header_cta_label.trim()) &&
    isSafeHref(settings.header_cta_url);

  const ctaIsExternal = /^https:\/\//i.test(settings.header_cta_url);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-xl">
      {showAnnouncement && (
        <div className="bg-foreground px-4 py-2.5 text-center text-sm font-medium tracking-wide text-background">
          {settings.announcement_text}
        </div>
      )}

      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          aria-label={`${settings.store_name} home`}
          className="flex min-w-0 items-center gap-3"
        >
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={`${settings.store_name} logo`}
              width={160}
              height={52}
              unoptimized
              className="h-10 w-auto max-w-36 object-contain"
            />
          ) : (
            <span className="truncate text-xl font-black tracking-[-0.05em] sm:text-2xl">
              {settings.store_name}
              <span className="text-primary">.</span>
            </span>
          )}
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-9 md:flex"
        >
          {navigation.map((item) => (
            <NavigationLink
              key={`${item.label}-${item.href}`}
              item={item}
            />
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          {showCta && (
            <Link
              href={settings.header_cta_url}
              target={ctaIsExternal ? "_blank" : undefined}
              rel={ctaIsExternal ? "noopener noreferrer" : undefined}
              className="hidden min-h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all duration-200 hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20 sm:inline-flex"
            >
              {settings.header_cta_label}
            </Link>
          )}

          <details className="group relative md:hidden">
            <summary
              aria-label="Open navigation menu"
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-border bg-surface transition-colors hover:border-primary hover:text-primary [&::-webkit-details-marker]:hidden"
            >
              <Menu size={19} strokeWidth={1.8} aria-hidden="true" />
            </summary>

            <nav
              aria-label="Mobile navigation"
              className="absolute right-0 top-14 w-64 rounded-xl border border-border bg-surface p-3 shadow-2xl"
            >
              {navigation.map((item) => (
                <NavigationLink
                  key={`${item.label}-${item.href}`}
                  item={item}
                  mobile
                />
              ))}

              {showCta && (
                <Link
                  href={settings.header_cta_url}
                  target={ctaIsExternal ? "_blank" : undefined}
                  rel={ctaIsExternal ? "noopener noreferrer" : undefined}
                  className="mt-2 block rounded-lg bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  {settings.header_cta_label}
                </Link>
              )}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
