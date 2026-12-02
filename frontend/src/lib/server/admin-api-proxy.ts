import "server-only";

import { NextRequest, NextResponse } from "next/server";
import { hasSameOrigin } from "@/lib/server/require-same-origin";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type AdminApiMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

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

  const accessToken = request.cookies.get(
    "admin_access_token",
  )?.value;

  if (!accessToken) {
    return NextResponse.json(
      { detail: "Administrator authentication is required." },
      { status: 401 },
    );
  }

  const headers = new Headers({
    Accept: "application/json",
    Authorization: `Bearer ${accessToken}`,
  });

  const contentType = request.headers.get("content-type");

  if (contentType && method !== "GET") {
    headers.set("Content-Type", contentType);
  }

  let body: BodyInit | undefined;

  if (method !== "GET" && method !== "DELETE") {
    if (contentType?.includes("multipart/form-data")) {
      body = await request.arrayBuffer();
    } else {
      body = await request.text();
    }
  }

  let djangoResponse: Response;

const targetUrl = `${DJANGO_API_URL}${endpoint}`;

console.log("[admin-api-proxy]", {
  method,
  endpoint,
  targetUrl,
});

try {
  djangoResponse = await fetch(targetUrl, {
    method,
    headers,
    body,
    cache: "no-store",
  });
} catch (error) {
  console.error("[admin-api-proxy] Error fetching Django API:", error);

  return NextResponse.json(
    { detail: "Unable to connect to the management service." },
    { status: 503 },
  );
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

  return new NextResponse(safeBody, {
    status: djangoResponse.status,
    headers: responseHeaders,
  });
}