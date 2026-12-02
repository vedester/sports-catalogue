"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

type RefreshResult = "success" | "expired" | "unavailable";

async function refreshAdminSession(): Promise<RefreshResult> {
  try {
    const response = await fetch("/api/admin/auth/refresh", {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      credentials: "same-origin",
    });

    if (response.ok) return "success";
    if (response.status === 401) return "expired";

    return "unavailable";
  } catch {
    return "unavailable";
  }
}

export default function AdminSessionRefresh() {
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    void refreshAdminSession().then((result) => {
      if (!active) return;

      if (result === "success") {
        router.refresh();
      } else if (result === "expired") {
        router.replace("/admin/login");
      } else {
        setError("The authentication service is temporarily unavailable.");
        setIsRefreshing(false);
      }
    });

    return () => {
      active = false;
    };
  }, [router]);

  async function handleRetry() {
    setIsRefreshing(true);
    setError("");

    const result = await refreshAdminSession();

    if (result === "success") {
      router.refresh();
    } else if (result === "expired") {
      router.replace("/admin/login");
    } else {
      setError("Unable to reach the authentication service. Please try again.");
      setIsRefreshing(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <RefreshCw
            size={22}
            className={isRefreshing ? "animate-spin" : ""}
          />
        </div>

        <h1 className="mt-5 text-xl font-semibold">
          {isRefreshing ? "Restoring your session" : "Session unavailable"}
        </h1>

        <p className="mt-2 text-sm leading-6 text-muted">
          {isRefreshing
            ? "Please wait while we securely verify your administrator session."
            : error}
        </p>

        {!isRefreshing && (
          <button
            type="button"
            onClick={handleRetry}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
          >
            <RefreshCw size={16} />
            Try again
          </button>
        )}
      </section>
    </main>
  );
}
