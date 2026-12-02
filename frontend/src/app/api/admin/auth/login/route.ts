// frontend/src/app/api/admin/auth/login/route.ts
import { NextRequest, NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/server/require-same-origin";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const ACCESS_TOKEN_MAX_AGE = 5 * 60;
const REFRESH_TOKEN_MAX_AGE = 24 * 60 * 60;

type DjangoLoginResponse = {
  message?: string;
  user?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
    is_staff: boolean;
    is_superuser: boolean;
    groups: string[];
  };
  tokens?: {
    access?: string;
    refresh?: string;
  };
  detail?: string;
  non_field_errors?: string[];
};

export async function POST(request: NextRequest) {
  if (!hasSameOrigin(request)) {
    return NextResponse.json(
      { detail: "Invalid request origin." },
      { status: 403 },
    );
  }

  const body = (await request.json().catch(() => null)) as {
    username?: unknown;
    password?: unknown;
  } | null;

  if (
    !body ||
    typeof body.username !== "string" ||
    typeof body.password !== "string" ||
    !body.username.trim() ||
    !body.password
  ) {
    return NextResponse.json(
      { detail: "Username and password are required." },
      { status: 400 },
    );
  }

  let djangoResponse: Response;

  try {
    djangoResponse = await fetch(
      `${DJANGO_API_URL}/api/v1/auth/login/`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: body.username.trim(),
          password: body.password,
        }),
        cache: "no-store",
      },
    );
  } catch {
    return NextResponse.json(
      { detail: "Unable to connect to the authentication service." },
      { status: 503 },
    );
  }

  const data = (await djangoResponse.json().catch(() => null)) as
    | DjangoLoginResponse
    | null;

  if (!djangoResponse.ok) {
    return NextResponse.json(
      {
        detail:
          data?.non_field_errors?.[0] ??
          data?.detail ??
          "Authentication failed.",
      },
      { status: djangoResponse.status },
    );
  }

  const accessToken = data?.tokens?.access;
  const refreshToken = data?.tokens?.refresh;
  const user = data?.user;

  if (
    typeof accessToken !== "string" ||
    typeof refreshToken !== "string" ||
    !accessToken ||
    !refreshToken ||
    !user ||
    user.is_staff !== true
  ) {
    return NextResponse.json(
      { detail: "The authentication service returned an invalid response." },
      { status: 502 },
    );
  }

  const response = NextResponse.json({
    message: "Login successful.",
    user,
  });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };

  response.cookies.set("admin_access_token", accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });

  response.cookies.set("admin_refresh_token", refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_TOKEN_MAX_AGE,
  });

  return response;
}
