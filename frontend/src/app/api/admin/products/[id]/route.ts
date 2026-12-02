import { NextRequest, NextResponse } from "next/server";
import { proxyAdminApi } from "@/lib/server/admin-api-proxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getEndpoint(
  context: RouteContext,
): Promise<string | NextResponse> {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { detail: "Invalid product ID." },
      { status: 400 },
    );
  }

  return `/api/v1/manage/products/${id}/`;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (endpoint instanceof NextResponse) {
    return endpoint;
  }

  return proxyAdminApi(request, endpoint, ["GET"]);
}

export async function PUT(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (endpoint instanceof NextResponse) {
    return endpoint;
  }

  return proxyAdminApi(request, endpoint, ["PUT"]);
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (endpoint instanceof NextResponse) {
    return endpoint;
  }

  return proxyAdminApi(request, endpoint, ["PATCH"]);
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (endpoint instanceof NextResponse) {
    return endpoint;
  }

  return proxyAdminApi(request, endpoint, ["DELETE"]);
}
