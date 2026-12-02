import { NextRequest, NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/server/require-same-origin";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

function clearAuthCookies(response: NextResponse) {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  };

  response.cookies.set("admin_access_token", "", cookieOptions);
  response.cookies.set("admin_refresh_token", "", cookieOptions);
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json(
      { detail: "Invalid request origin." },
      { status: 403 },
    );
  }

  const accessToken = request.cookies.get(
    "admin_access_token",
  )?.value;

  const refreshToken = request.cookies.get(
    "admin_refresh_token",
  )?.value;

  if (accessToken && refreshToken) {
    try {
      await fetch(`${DJANGO_API_URL}/api/v1/auth/logout/`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ refresh: refreshToken }),
        cache: "no-store",
      });
    } catch {
      // Local cookies will still be cleared if Django is unavailable.
    }
  }

  const response = NextResponse.json({
    message: "You have been logged out.",
  });

  clearAuthCookies(response);

  return response;
}
