import { NextRequest } from "next/server";

import { proxyAdminApi } from "@/lib/server/admin-api-proxy";

export async function GET(request: NextRequest) {
  return proxyAdminApi(
    request,
    "/api/v1/manage/settings/",
    ["GET"],
  );
}

export async function PATCH(request: NextRequest) {
  return proxyAdminApi(
    request,
    "/api/v1/manage/settings/",
    ["PATCH"],
  );
}

export async function PUT(request: NextRequest) {
  return proxyAdminApi(
    request,
    "/api/v1/manage/settings/",
    ["PUT"],
  );
}
