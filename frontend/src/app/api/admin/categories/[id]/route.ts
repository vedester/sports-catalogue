import { NextRequest } from "next/server";
import { proxyAdminApi } from "@/lib/server/admin-api-proxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function getEndpoint(context: RouteContext) {
  const { id } = await context.params;

  if (!/^\d+$/.test(id)) {
    return null;
  }

  return `/api/v1/manage/categories/${id}/`;
}

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (!endpoint) {
    return Response.json(
      { detail: "Invalid category ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(request, endpoint, ["GET"]);
}

export async function PUT(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (!endpoint) {
    return Response.json(
      { detail: "Invalid category ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(request, endpoint, ["PUT"]);
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (!endpoint) {
    return Response.json(
      { detail: "Invalid category ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(request, endpoint, ["PATCH"]);
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  const endpoint = await getEndpoint(context);

  if (!endpoint) {
    return Response.json(
      { detail: "Invalid category ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(request, endpoint, ["DELETE"]);
}
