import { NextResponse } from "next/server";
import {
  ACTION_ITEMS,
  DIVISION_FLOW,
  PRODUCT_CARDS,
} from "@/data/mock-plant";

export async function GET() {
  const isSheetsConfigured = Boolean(
    process.env.GOOGLE_SHEETS_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );

  return NextResponse.json({
    source: isSheetsConfigured ? "google-sheets" : "mock-example",
    syncedAt: new Date().toISOString(),
    divisionFlow: DIVISION_FLOW,
    actionItems: ACTION_ITEMS,
    productCards: PRODUCT_CARDS,
  });
}
