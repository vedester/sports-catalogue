import type { ReactNode } from "react";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import AdminShell from "@/features/admin/components/admin-shell";
import AdminSessionRefresh from "@/features/admin/components/admin-session-refresh";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type AdminUser = {
  id: number;
  username: string;
  is_staff: boolean;
  is_superuser: boolean;
};

function AdminLoadingFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <p className="text-sm text-muted">Verifying administrator session...</p>
    </main>
  );
}

function AuthenticationServiceUnavailable() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="text-xl font-semibold">
          Authentication service unavailable
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          We could not verify your administrator session. Check that the
          backend is running, then try again.
        </p>
        <a
          href="/admin"
          className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
        >
          Try again
        </a>
      </section>
    </main>
  );
}

function AccessDenied() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <h1 className="text-xl font-semibold">Access denied</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          This account does not have administrator access.
        </p>
        <a
          href="/admin/login"
          className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
        >
          Return to sign in
        </a>
      </section>
    </main>
  );
}

async function AdminWorkspaceGuard({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get("admin_access_token")?.value;
  const refreshToken = cookieStore.get("admin_refresh_token")?.value;

  if (!accessToken) {
    if (refreshToken) {
      return <AdminSessionRefresh />;
    }

    redirect("/admin/login");
  }

  let djangoResponse: Response;

  try {
    djangoResponse = await fetch(
      `${DJANGO_API_URL}/api/v1/auth/me/`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );
  } catch {
    return <AuthenticationServiceUnavailable />;
  }

  if (djangoResponse.status === 401) {
    if (refreshToken) {
      return <AdminSessionRefresh />;
    }

    redirect("/admin/login");
  }

  if (!djangoResponse.ok) {
    return <AuthenticationServiceUnavailable />;
  }

  const user = (await djangoResponse.json().catch(() => null)) as
    | AdminUser
    | null;

  if (!user) {
    return <AuthenticationServiceUnavailable />;
  }

  if (!user.is_staff) {
    return <AccessDenied />;
  }

  return <AdminShell>{children}</AdminShell>;
}

export default function AdminLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Suspense fallback={<AdminLoadingFallback />}>
      <AdminWorkspaceGuard>{children}</AdminWorkspaceGuard>
    </Suspense>
  );
}
