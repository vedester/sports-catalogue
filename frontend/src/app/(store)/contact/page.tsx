import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";

import { getStorefrontSettings } from "@/features/store/services/storefront-settings-service";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Sports Catalogue for product and general enquiries.",
};

function normalisePhone(value: string): string {
  return value.replace(/\D/g, "");
}

export default async function ContactPage() {
  const settings = await getStorefrontSettings();

  const whatsappNumber = normalisePhone(settings.whatsapp_number);
  const hasContactDetails = Boolean(
    settings.email ||
      settings.phone ||
      whatsappNumber ||
      settings.address ||
      settings.city,
  );

  const location = [
    settings.address,
    settings.city,
    settings.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <main>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            <span className="h-px w-8 bg-primary" />
            Get in touch
          </p>

          <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            Contact us<span className="text-primary">.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg">
            Have a question about a product or need assistance? Reach out
            through one of our available contact channels.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_0.8fr]">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              We&apos;d like to hear from you.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
              Choose a contact method below and get in touch with
              {` ${settings.store_name}`} for assistance.
            </p>

            {hasContactDetails ? (
              <div className="mt-9 grid gap-4 sm:grid-cols-2">
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="group rounded-xl border border-border p-6 transition-colors hover:border-primary"
                  >
                    <Mail size={24} className="text-primary" />
                    <h3 className="mt-5 font-semibold">Email</h3>
                    <p className="mt-2 break-all text-sm text-muted">
                      {settings.email}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
                      Send an email
                      <ArrowUpRight size={16} />
                    </span>
                  </a>
                )}

                {settings.phone && (
                  <a
                    href={`tel:${settings.phone}`}
                    className="group rounded-xl border border-border p-6 transition-colors hover:border-primary"
                  >
                    <Phone size={24} className="text-primary" />
                    <h3 className="mt-5 font-semibold">Phone</h3>
                    <p className="mt-2 text-sm text-muted">
                      {settings.phone}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
                      Call us
                      <ArrowUpRight size={16} />
                    </span>
                  </a>
                )}

                {whatsappNumber && (
                  <a
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl border border-border p-6 transition-colors hover:border-primary"
                  >
                    <MessageCircle size={24} className="text-primary" />
                    <h3 className="mt-5 font-semibold">WhatsApp</h3>
                    <p className="mt-2 text-sm text-muted">
                      Chat with us about your enquiry.
                    </p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary">
                      Start a conversation
                      <ArrowUpRight size={16} />
                    </span>
                  </a>
                )}

                {location && (
                  <div className="rounded-xl border border-border p-6">
                    <MapPin size={24} className="text-primary" />
                    <h3 className="mt-5 font-semibold">Location</h3>
                    <p className="mt-2 text-sm leading-7 text-muted">
                      {location}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-9 rounded-xl border border-border bg-surface p-7">
                <p className="text-sm leading-7 text-muted">
                  Contact information is not available at the moment.
                  Please check back later.
                </p>
              </div>
            )}
          </div>

          <aside className="h-fit rounded-2xl bg-surface p-7 sm:p-9">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Need something?
            </p>
            <h2 className="mt-4 text-2xl font-bold tracking-tight">
              Browse our catalogue.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted">
              Explore the available products and categories while you&apos;re
              here.
            </p>
            <Link
              href="/products"
              className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Shop all products
              <ArrowUpRight size={18} />
            </Link>
          </aside>
        </div>
      </section>
    </main>
  );
}
