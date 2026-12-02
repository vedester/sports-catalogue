import { NextRequest, NextResponse } from "next/server";
import { proxyAdminApi } from "@/lib/server/admin-api-proxy";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { detail: "Invalid image ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(
    request,
    `/api/v1/manage/images/${id}/`,
    ["PATCH"],
  );
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  const { id } = await context.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { detail: "Invalid image ID." },
      { status: 400 },
    );
  }

  return proxyAdminApi(
    request,
    `/api/v1/manage/images/${id}/`,
    ["DELETE"],
  );
}
