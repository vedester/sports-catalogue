import "server-only";

import { cookies } from "next/headers";

const DJANGO_API_URL = (
  process.env.DJANGO_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type ProductRecord = {
  id: number;
};

type CategoryRecord = {
  id: number;
};

type BrandRecord = {
  id: number;
};

type StockRecord = {
  id: number;
  quantity: number;
};

type MetricResult = {
  value: number | null;
  error: boolean;
};

export type DashboardSummary = {
  products: MetricResult;
  categories: MetricResult;
  brands: MetricResult;
  stockRecords: MetricResult;
  stockUnits: MetricResult;
  hasErrors: boolean;
};

async function fetchManagementList<T>(
  endpoint: string,
  accessToken: string,
): Promise<T[]> {
  const response = await fetch(`${DJANGO_API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Management API request failed with status ${response.status}.`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The management API returned an unexpected response.");
  }

  return data as T[];
}

function getMetric(
  result: PromiseSettledResult<unknown[]>,
): MetricResult {
  if (result.status === "rejected") {
    return {
      value: null,
      error: true,
    };
  }

  return {
    value: result.value.length,
    error: false,
  };
}

function getStockUnits(
  result: PromiseSettledResult<StockRecord[]>,
): MetricResult {
  if (result.status === "rejected") {
    return {
      value: null,
      error: true,
    };
  }

  const total = result.value.reduce(
    (sum, record) => sum + record.quantity,
    0,
  );

  return {
    value: total,
    error: false,
  };
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("admin_access_token")?.value;

  if (!accessToken) {
    const unavailable: MetricResult = {
      value: null,
      error: true,
    };

    return {
      products: unavailable,
      categories: unavailable,
      brands: unavailable,
      stockRecords: unavailable,
      stockUnits: unavailable,
      hasErrors: true,
    };
  }

  const results = await Promise.allSettled([
    fetchManagementList<ProductRecord>(
      "/api/v1/manage/products/",
      accessToken,
    ),
    fetchManagementList<CategoryRecord>(
      "/api/v1/manage/categories/",
      accessToken,
    ),
    fetchManagementList<BrandRecord>(
      "/api/v1/manage/brands/",
      accessToken,
    ),
    fetchManagementList<StockRecord>(
      "/api/v1/inventory/stock/",
      accessToken,
    ),
  ]);

  const [productsResult, categoriesResult, brandsResult, stockResult] =
    results;

  const products = getMetric(productsResult);
  const categories = getMetric(categoriesResult);
  const brands = getMetric(brandsResult);
  const stockRecords = getMetric(stockResult);
  const stockUnits = getStockUnits(stockResult);

  return {
    products,
    categories,
    brands,
    stockRecords,
    stockUnits,
    hasErrors: results.some((result) => result.status === "rejected"),
  };
}
