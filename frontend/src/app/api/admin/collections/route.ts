import { NextRequest } from "next/server";
import { proxyAdminApi } from "@/lib/server/admin-api-proxy";

const ENDPOINT = "/api/v1/manage/collections/";

export async function GET(request: NextRequest) {
  return proxyAdminApi(request, ENDPOINT, ["GET"]);
}

export async function POST(request: NextRequest) {
  return proxyAdminApi(request, ENDPOINT, ["POST"]);
}
