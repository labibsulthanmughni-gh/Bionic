import { NextResponse } from "next/server";
import {
  ACTION_ITEMS,
  DIVISION_FLOW,
  PRODUCT_CARDS,
} from "@/data/mock-plant";
import { guardApi } from "@/lib/api-guard";

export async function GET(req: Request) {
  const g = await guardApi(req, [
    "SUPER_ADMIN",
    "MANAGER",
    "PPIC",
    "MARKETING",
    "WAREHOUSE_RM",
    "PRODUKSI",
    "WAREHOUSE_FG",
  ]);
  if ("error" in g) return g.error;

  const isSheetsConfigured = Boolean(
    process.env.GOOGLE_SHEETS_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );

  return NextResponse.json({
    source: isSheetsConfigured ? "google-sheets" : "mock-example",
    syncedAt: new Date().toISOString(),
    role: g.session.peran,
    divisionFlow: DIVISION_FLOW,
    actionItems: ACTION_ITEMS,
    productCards: PRODUCT_CARDS,
  });
}
