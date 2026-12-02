import { NextRequest, NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/server/require-same-origin";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const ACCESS_TOKEN_MAX_AGE = 5 * 60;
const REFRESH_TOKEN_MAX_AGE = 24 * 60 * 60;

function clearAuthCookies(response: NextResponse) {
  response.cookies.set("admin_access_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set("admin_refresh_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json(
      { detail: "Invalid request origin." },
      { status: 403 },
    );
  }

  const refreshToken = request.cookies.get(
    "admin_refresh_token",
  )?.value;

  if (!refreshToken) {
    return NextResponse.json(
      { detail: "Your session has expired. Please log in again." },
      { status: 401 },
    );
  }

  let djangoResponse: Response;

  try {
    djangoResponse = await fetch(
      `${DJANGO_API_URL}/api/v1/auth/refresh/`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh: refreshToken }),
        cache: "no-store",
      },
    );
  } catch {
    return NextResponse.json(
      { detail: "Unable to connect to the authentication service." },
      { status: 503 },
    );
  }

  const data = (await djangoResponse.json().catch(() => null)) as {
    access?: string;
    refresh?: string;
    detail?: string;
  } | null;

  if (!djangoResponse.ok || !data?.access) {
    const response = NextResponse.json(
      {
        detail: "Your session has expired. Please log in again.",
      },
      { status: 401 },
    );

    clearAuthCookies(response);
    return response;
  }

  const response = NextResponse.json({
    message: "Session refreshed.",
  });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  response.cookies.set("admin_access_token", data.access, {
    ...cookieOptions,
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });

  // Supports refresh-token rotation if enabled in Django later.
  if (data.refresh) {
    response.cookies.set("admin_refresh_token", data.refresh, {
      ...cookieOptions,
      maxAge: REFRESH_TOKEN_MAX_AGE,
    });
  }

  return response;
}
