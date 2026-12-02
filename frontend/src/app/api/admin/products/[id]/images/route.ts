import { NextRequest, NextResponse } from "next/server";
import { proxyAdminApi } from "@/lib/server/admin-api-proxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { detail: "Invalid product ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(
    request,
    `/api/v1/manage/products/${id}/images/`,
    ["GET"],
  );
}

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { detail: "Invalid product ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(
    request,
    `/api/v1/manage/products/${id}/images/`,
    ["POST"],
  );
}
