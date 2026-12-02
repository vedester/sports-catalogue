import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Target, Trophy } from "lucide-react";

import { getStorefrontSettings } from "@/features/store/services/storefront-settings-service";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn more about Sports Catalogue and our approach to sports apparel, footwear and equipment.",
};

export default async function AboutPage() {
  const settings = await getStorefrontSettings();

  return (
    <main>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <p className="flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            <span className="h-px w-8 bg-primary" />
            Who we are
          </p>

          <h1 className="mt-6 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            About <span className="text-primary">{settings.store_name}</span>
          </h1>

          {settings.tagline && (
            <p className="mt-6 text-xl font-medium text-foreground">
              {settings.tagline}
            </p>
          )}

          <p className="mt-5 max-w-2xl text-base leading-8 text-muted sm:text-lg">
            {settings.description ||
              "We bring together sports apparel, footwear and equipment to help you find the essentials for your game, training and everyday sporting needs."}
          </p>

          <Link
            href="/products"
            className="mt-9 inline-flex min-h-12 items-center gap-3 rounded-lg bg-primary px-7 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Explore our products
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            What matters to us
          </p>
          <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Made for every game.
          </h2>
          <p className="mt-5 text-base leading-8 text-muted">
            Finding the right sporting essentials should be straightforward.
            Our catalogue brings products together in one place so you can
            explore available options and choose what suits your needs.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <article className="rounded-2xl border border-border bg-surface p-7">
            <ShoppingBag size={26} className="text-primary" />
            <h3 className="mt-5 text-lg font-semibold">A focused catalogue</h3>
            <p className="mt-3 text-sm leading-7 text-muted">
              Explore sportswear, footwear and other sporting essentials in
              one convenient catalogue.
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-7">
            <Target size={26} className="text-primary" />
            <h3 className="mt-5 text-lg font-semibold">Easy discovery</h3>
            <p className="mt-3 text-sm leading-7 text-muted">
              Browse products and categories to find items that match your
              interests and requirements.
            </p>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-7">
            <Trophy size={26} className="text-primary" />
            <h3 className="mt-5 text-lg font-semibold">Built around sport</h3>
            <p className="mt-3 text-sm leading-7 text-muted">
              Whether you play, train or simply enjoy sports, discover
              essentials for your sporting journey.
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}
