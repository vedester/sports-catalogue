import Image from "next/image";
import Link from "next/link";
import {
  Camera,
  Globe,
  Music2,
} from "lucide-react";

import { getApiImageUrl } from "@/lib/images";
import type {
  StorefrontLink,
  StorefrontSettings,
} from "@/features/store/types/storefront-settings";

type SiteFooterProps = {
  settings: StorefrontSettings;
};

function isSafeHref(href: string): boolean {
  return (
    (href.startsWith("/") && !href.startsWith("//")) ||
    /^https:\/\/[^\s]+$/i.test(href)
  );
}

function FooterLinks({
  links,
}: {
  links: StorefrontLink[];
}) {
  return (
    <ul className="mt-4 space-y-3 text-sm text-muted">
      {[...links]
        .filter((item) => item.is_visible && isSafeHref(item.href))
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((item) => {
          const external = /^https:\/\//i.test(item.href);

          return (
            <li key={`${item.label}-${item.href}`}>
              <Link
                href={item.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className="transition-colors hover:text-primary"
              >
                {item.label}
              </Link>
            </li>
          );
        })}
    </ul>
  );
}

export default function SiteFooter({ settings }: SiteFooterProps) {
  const logoUrl = settings.logo
    ? getApiImageUrl(settings.logo)
    : null;

  const supportLinks = [...(settings.footer_support_links || [])];

  if (settings.show_staff_login) {
    supportLinks.push({
      label: "Staff Login",
      href: "/admin/login",
      is_visible: true,
      sort_order: 999,
    });
  }

  const socialLinks = [
    {
      label: "Instagram",
      href: settings.instagram_url,
      Icon: Camera,
    },
    {
      label: "Facebook",
      href: settings.facebook_url,
      Icon: Globe,
    },
    {
      label: "TikTok",
      href: settings.tiktok_url,
      Icon: Music2,
    },
  ].filter((item) => item.href && isSafeHref(item.href));

  const location = [
    settings.address,
    settings.city,
    settings.country,
  ].filter(Boolean).join(", ");

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-4 lg:px-12">
        <div className="lg:col-span-2">
          <Link
            href="/"
            aria-label={`${settings.store_name} home`}
            className="inline-flex items-center"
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
              <span className="text-2xl font-extrabold tracking-tight">
                {settings.store_name}
                <span className="text-primary">.</span>
              </span>
            )}
          </Link>

          {settings.description && (
            <p className="mt-4 max-w-md text-sm leading-7 text-muted">
              {settings.description}
            </p>
          )}

          {(settings.email || settings.phone || location) && (
            <div className="mt-5 space-y-2 text-sm text-muted">
              {settings.email && (
                <p>
                  Email:{" "}
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-primary"
                  >
                    {settings.email}
                  </a>
                </p>
              )}

              {settings.phone && (
                <p>
                  Phone:{" "}
                  <a
                    href={`tel:${settings.phone}`}
                    className="hover:text-primary"
                  >
                    {settings.phone}
                  </a>
                </p>
              )}

              {location && <p>{location}</p>}
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary hover:text-primary"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Explore
          </h2>
          <FooterLinks links={settings.footer_explore_links || []} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Customer Support
          </h2>
          <FooterLinks links={supportLinks} />
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-sm text-muted sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <p>
            © {new Date().getFullYear()} {settings.store_name}. All rights reserved.
          </p>

          {settings.footer_tagline && (
            <p>{settings.footer_tagline}</p>
          )}
        </div>
      </div>
    </footer>
  );
}
