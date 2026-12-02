
import Link from "next/link";
import {
  Package,
  Folder,
  Tag,
  Warehouse,
  Boxes,
  ArrowUpRight,
  Activity,
  Database,
  ShieldCheck,
  Image,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Layers,
  Settings,
  Cloud,
  Server,
} from "lucide-react";

import { getDashboardSummary } from "@/features/admin/services/dashboard-service";

export default async function AdminDashboardPage() {
  const summary = await getDashboardSummary();

  const statistics = [
    {
      label: "Total products",
      value: summary.products.value,
      description: "Products in your catalogue",
      icon: Package,
      href: "/admin/products",
    },
    {
      label: "Categories",
      value: summary.categories.value,
      description: "Product categories",
      icon: Folder,
      href: "/admin/categories",
    },
    {
      label: "Brands",
      value: summary.brands.value,
      description: "Registered product brands",
      icon: Tag,
      href: "/admin/brands",
    },
    {
      label: "Stock records",
      value: summary.stockRecords.value,
      description: "Products and variants tracked",
      icon: Warehouse,
      href: "/admin/products",
    },
    {
      label: "Units in stock",
      value: summary.stockUnits.value,
      description: "Combined recorded stock quantity",
      icon: Boxes,
      href: "/admin/products",
    },
  ];

  const systemItems = [
    {
      title: "Django API connection",
      description:
        "Dashboard information is retrieved from the Django management API.",
      icon: Database,
      complete: !summary.hasErrors,
      status: summary.hasErrors ? "Needs attention" : "Connected",
    },
    {
      title: "Administrator authentication",
      description:
        "Your administrator session is verified by the backend.",
      icon: ShieldCheck,
      complete: true,
      status: "Verified",
    },
    {
      title: "Catalogue management",
      description:
        "Products, categories, collections and brands can be managed from this workspace.",
      icon: Package,
      complete: true,
      status: "Available",
    },
    {
      title: "Media library",
      description:
        "Manage and reuse images across your catalogue.",
      icon: Image,
      complete: true,
      status: "Available",
    },
    {
      title: "Store settings",
      description:
        "Configure store identity, contact details, social links and storefront content.",
      icon: Settings,
      complete: true,
      status: "Available",
    },
  ];

  const quickActions = [
    {
      title: "Products",
      description: "Add, edit and manage products.",
      icon: Package,
      href: "/admin/products",
    },
    {
      title: "Categories",
      description: "Organise your product catalogue.",
      icon: Folder,
      href: "/admin/categories",
    },
    {
      title: "Collections",
      description: "Organise featured product groups.",
      icon: Layers,
      href: "/admin/collections",
    },
    {
      title: "Brands",
      description: "Manage product brands.",
      icon: Tag,
      href: "/admin/brands",
    },
    {
      title: "Media library",
      description: "Upload and manage catalogue images.",
      icon: Image,
      href: "/admin/media",
    },
    {
      title: "Store settings",
      description: "Configure your storefront.",
      icon: Settings,
      href: "/admin/settings",
    },
  ];

  const deploymentSteps = [
    {
      title: "Database configuration",
      description:
        "Configure Supabase PostgreSQL and prepare the production database.",
      icon: Database,
      status: "Next step",
    },
    {
      title: "Backend deployment",
      description:
        "Deploy the Django API to Render and configure production environment variables.",
      icon: Server,
      status: "Upcoming",
    },
    {
      title: "Production verification",
      description:
        "Verify API connectivity, authentication, media storage and frontend integration.",
      icon: Cloud,
      status: "Upcoming",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Store management
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage your store, catalogue, inventory and configuration.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs font-medium text-muted">
          <span
            className={`h-2 w-2 rounded-full ${
              summary.hasErrors ? "bg-amber-500" : "bg-emerald-500"
            }`}
          />
          {summary.hasErrors
            ? "Some data unavailable"
            : "API connection healthy"}
        </div>
      </section>

      {/* API error */}
      {summary.hasErrors && (
        <section
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4"
        >
          <AlertCircle
            size={19}
            className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400"
          />

          <div>
            <h2 className="text-sm font-medium">
              Some dashboard data could not be loaded
            </h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              One or more management endpoints did not return valid data.
              Available statistics are still displayed. Check the backend
              connection and administrator session.
            </p>
          </div>
        </section>
      )}

      {/* Statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Store overview</h2>
          <p className="mt-1 text-sm text-muted">
            Current figures retrieved from your database.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="rounded-xl border border-border bg-surface p-5 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-muted">
                    {stat.label}
                  </p>

                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>
                </div>

                <p className="mt-5 text-3xl font-semibold tracking-tight tabular-nums">
                  {stat.value === null
                    ? "—"
                    : stat.value.toLocaleString("en-KE")}
                </p>

                <p className="mt-1 text-xs text-muted">
                  {stat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Quick actions</h2>
          <p className="mt-1 text-sm text-muted">
            Go directly to the areas you manage most often.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-primary/40"
              >
                <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon size={20} strokeWidth={1.8} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-medium">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight
                  size={17}
                  className="shrink-0 text-muted transition-colors group-hover:text-primary"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* System status and activity */}
      <section className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-border bg-surface">
          <div className="border-b border-border p-5">
            <h2 className="font-semibold">System status</h2>
            <p className="mt-1 text-sm text-muted">
              Availability of the implemented store management features.
            </p>
          </div>

          <div className="divide-y divide-border">
            {systemItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-background text-muted">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-medium">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {item.description}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                      item.complete
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {item.complete ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <AlertCircle size={12} />
                    )}
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-surface">
          <div className="border-b border-border p-5">
            <h2 className="font-semibold">Recent activity</h2>
            <p className="mt-1 text-sm text-muted">
              Administrative changes made to your store.
            </p>
          </div>

          <div className="flex min-h-72 flex-col items-center justify-center p-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-background text-muted">
              <Activity size={22} strokeWidth={1.7} />
            </div>

            <h3 className="mt-4 text-sm font-semibold">
              No activity records available
            </h3>

            <p className="mt-2 max-w-xs text-xs leading-5 text-muted">
              Activity history will appear here once administrative
              activity logging is implemented.
            </p>
          </div>
        </div>
      </section>

      {/* Deployment roadmap */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold">Deployment roadmap</h2>
          <p className="mt-1 text-sm text-muted">
            Remaining infrastructure work before production.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {deploymentSteps.map((step, index) => {
            const Icon = step.icon;

            return (
              <article
                key={step.title}
                className="rounded-xl border border-border bg-surface p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-background text-muted">
                    <Icon size={19} strokeWidth={1.8} />
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-background px-2.5 py-1 text-[11px] font-medium text-muted">
                    <Clock3 size={12} />
                    {step.status}
                  </span>
                </div>

                <p className="mt-4 text-xs font-medium text-primary">
                  STEP {index + 1}
                </p>

                <h3 className="mt-2 text-sm font-semibold">
                  {step.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-muted">
                  {step.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Workspace information */}
      <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">
            Your administration workspace
          </p>
          <p className="mt-1 text-xs text-muted">
            Your catalogue, inventory, media and store configuration are
            managed from this workspace.
          </p>
        </div>

        <Link
          href="/admin/settings"
          className="inline-flex w-fit items-center gap-2 text-xs font-medium text-muted transition-colors hover:text-primary"
        >
          Store settings
          <ArrowUpRight size={15} />
        </Link>
      </section>
    </div>
  );
}
