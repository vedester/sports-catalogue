import { NextRequest } from "next/server";
import { proxyAdminApi } from "@/lib/server/admin-api-proxy";

export async function GET(request: NextRequest) {
  return proxyAdminApi(
    request,
    "/api/v1/manage/media/",
    ["GET"],
  );
}
