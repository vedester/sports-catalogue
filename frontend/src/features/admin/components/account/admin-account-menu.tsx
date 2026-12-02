"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  LoaderCircle,
  LogOut,
  UserRound,
} from "lucide-react";

type AdminUser = {
  id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string;
};

export default function AdminAccountMenu() {
  const router = useRouter();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const response = await fetch("/api/admin/auth/me/", {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load administrator details.");
        }

        const data = await response.json();
        setUser(data.user as AdminUser);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError("Account details unavailable.");
      }
    }

    void loadUser();

    return () => controller.abort();
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/admin/auth/logout/", {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch {
      setError("Unable to log out. Please try again.");
      setIsLoggingOut(false);
    }
  }

  const displayName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(" ") ||
      user.username
    : "Administrator";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-left transition-colors hover:bg-muted/10"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
          <UserRound size={17} />
        </span>

        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-36 truncate text-xs font-medium">
            {displayName}
          </span>
          <span className="block text-[11px] text-muted">
            Administrator
          </span>
        </span>

        <ChevronDown
          size={15}
          className={`text-muted transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-border bg-surface p-2 shadow-xl"
        >
          <div className="border-b border-border px-3 py-3">
            <p className="truncate text-sm font-medium">
              {displayName}
            </p>
            <p className="mt-1 truncate text-xs text-muted">
              {user?.email || user?.username || "Administrator account"}
            </p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:text-red-400"
          >
            {isLoggingOut ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <LogOut size={17} />
            )}
            {isLoggingOut ? "Signing out..." : "Logout"}
          </button>

          {error && (
            <p role="alert" className="px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
