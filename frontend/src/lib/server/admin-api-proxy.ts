
import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/server/require-same-origin";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const ACCESS_TOKEN_MAX_AGE = 5 * 60;
const REFRESH_TOKEN_MAX_AGE = 24 * 60 * 60;

type AdminApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RefreshResult =
  | {
      success: true;
      accessToken: string;
      refreshToken?: string;
    }
  | {
      success: false;
      reason: "expired" | "unavailable";
    };

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
}

function clearAuthCookies(response: NextResponse) {
  response.cookies.set("admin_access_token", "", {
    ...cookieOptions(),
    maxAge: 0,
  });

  response.cookies.set("admin_refresh_token", "", {
    ...cookieOptions(),
    maxAge: 0,
  });
}

async function refreshAdminAccessToken(
  refreshToken: string,
): Promise<RefreshResult> {
  let response: Response;

  try {
    response = await fetch(
      `${DJANGO_API_URL}/api/v1/auth/refresh/`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh: refreshToken,
        }),
        cache: "no-store",
      },
    );
  } catch (error) {
    console.error("[admin-api-proxy] Token refresh failed:", error);

    return {
      success: false,
      reason: "unavailable",
    };
  }

  const data = (await response.json().catch(() => null)) as {
    access?: string;
    refresh?: string;
  } | null;

  if (
    !response.ok ||
    typeof data?.access !== "string" ||
    !data.access
  ) {
    if ([400, 401].includes(response.status)) {
      return {
        success: false,
        reason: "expired",
      };
    }

    return {
      success: false,
      reason: "unavailable",
    };
  }

  return {
    success: true,
    accessToken: data.access,
    refreshToken:
      typeof data.refresh === "string" ? data.refresh : undefined,
  };
}

function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken?: string,
) {
  response.cookies.set("admin_access_token", accessToken, {
    ...cookieOptions(),
    maxAge: ACCESS_TOKEN_MAX_AGE,
  });

  if (refreshToken) {
    response.cookies.set("admin_refresh_token", refreshToken, {
      ...cookieOptions(),
      maxAge: REFRESH_TOKEN_MAX_AGE,
    });
  }
}

async function sendToDjango(
  method: AdminApiMethod,
  targetUrl: string,
  accessToken: string,
  contentType: string | null,
  body: BodyInit | undefined,
): Promise<Response> {
  const headers = new Headers({
    Accept: "application/json",
    Authorization: `Bearer ${accessToken}`,
  });

  if (contentType && method !== "GET") {
    headers.set("Content-Type", contentType);
  }

  return fetch(targetUrl, {
    method,
    headers,
    body,
    cache: "no-store",
  });
}

export async function proxyAdminApi(
  request: NextRequest,
  endpoint: string,
  allowedMethods: readonly AdminApiMethod[],
): Promise<NextResponse> {
  const method = request.method as AdminApiMethod;

  if (!allowedMethods.includes(method)) {
    return NextResponse.json(
      { detail: "Method not allowed." },
      { status: 405 },
    );
  }

  if (method !== "GET" && !hasSameOrigin(request)) {
    return NextResponse.json(
      { detail: "Invalid request origin." },
      { status: 403 },
    );
  }

  const contentType = request.headers.get("content-type");

  let body: BodyInit | undefined;

  if (method !== "GET" && method !== "DELETE") {
    if (contentType?.includes("multipart/form-data")) {
      body = await request.arrayBuffer();
    } else {
      body = await request.text();
    }
  }

  const targetUrl = `${DJANGO_API_URL}${endpoint}`;

  let accessToken = request.cookies.get(
    "admin_access_token",
  )?.value;

  const originalRefreshToken = request.cookies.get(
    "admin_refresh_token",
  )?.value;

  let refreshed = false;
  let newRefreshToken: string | undefined;

  // Refresh before making the request if the access cookie is missing.
  if (!accessToken) {
    if (!originalRefreshToken) {
      return NextResponse.json(
        { detail: "Your session has expired. Please log in again." },
        { status: 401 },
      );
    }

    const refreshResult =
      await refreshAdminAccessToken(originalRefreshToken);

    if (!refreshResult.success) {
      if (refreshResult.reason === "unavailable") {
        return NextResponse.json(
          { detail: "Unable to verify your administrator session." },
          { status: 503 },
        );
      }

      const response = NextResponse.json(
        { detail: "Your session has expired. Please log in again." },
        { status: 401 },
      );

      clearAuthCookies(response);
      return response;
    }

    accessToken = refreshResult.accessToken;
    newRefreshToken = refreshResult.refreshToken;
    refreshed = true;
  }

  let djangoResponse: Response;

  try {
    djangoResponse = await sendToDjango(
      method,
      targetUrl,
      accessToken,
      contentType,
      body,
    );
  } catch (error) {
    console.error("[admin-api-proxy] Django request failed:", error);

    return NextResponse.json(
      { detail: "Unable to connect to the management service." },
      { status: 503 },
    );
  }

  // Retry once if Django rejects the access token.
  if (djangoResponse.status === 401 && !refreshed) {
    if (!originalRefreshToken) {
      const response = NextResponse.json(
        { detail: "Your session has expired. Please log in again." },
        { status: 401 },
      );

      clearAuthCookies(response);
      return response;
    }

    const refreshResult =
      await refreshAdminAccessToken(originalRefreshToken);

    if (!refreshResult.success) {
      if (refreshResult.reason === "unavailable") {
        return NextResponse.json(
          { detail: "Unable to verify your administrator session." },
          { status: 503 },
        );
      }

      const response = NextResponse.json(
        { detail: "Your session has expired. Please log in again." },
        { status: 401 },
      );

      clearAuthCookies(response);
      return response;
    }

    accessToken = refreshResult.accessToken;
    newRefreshToken = refreshResult.refreshToken;
    refreshed = true;

    try {
      djangoResponse = await sendToDjango(
        method,
        targetUrl,
        accessToken,
        contentType,
        body,
      );
    } catch (error) {
      console.error("[admin-api-proxy] Retried Django request failed:", error);

      return NextResponse.json(
        { detail: "Unable to connect to the management service." },
        { status: 503 },
      );
    }
  }

  const responseBody = await djangoResponse.text();
  const responseHeaders = new Headers();

  const upstreamContentType =
    djangoResponse.headers.get("content-type");

  if (upstreamContentType) {
    responseHeaders.set("Content-Type", upstreamContentType);
  }

  const safeBody =
    [204, 205, 304].includes(djangoResponse.status)
      ? null
      : responseBody;

  const response = new NextResponse(safeBody, {
    status: djangoResponse.status,
    headers: responseHeaders,
  });

  // Persist renewed cookies on the response.
  if (refreshed && accessToken) {
    setAuthCookies(response, accessToken, newRefreshToken);
  }

  return response;
}
