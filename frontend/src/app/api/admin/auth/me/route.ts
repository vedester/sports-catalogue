import { NextRequest, NextResponse } from "next/server";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get(
    "admin_access_token",
  )?.value;

  if (!accessToken) {
    return NextResponse.json(
      { detail: "Authentication required." },
      { status: 401 },
    );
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
    return NextResponse.json(
      { detail: "Unable to connect to the authentication service." },
      { status: 503 },
    );
  }

  const data = await djangoResponse.json().catch(() => null);

  if (!djangoResponse.ok) {
    return NextResponse.json(
      {
        detail:
          djangoResponse.status === 401
            ? "Your session has expired."
            : "Unable to retrieve your account.",
      },
      { status: djangoResponse.status },
    );
  }

  return NextResponse.json({ user: data });
}
