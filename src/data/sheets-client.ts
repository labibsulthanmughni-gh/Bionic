import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

function getSheetsClient() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (!(email && rawKey)) {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_EMAIL dan GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY wajib diisi di .env"
    );
  }

  const auth = new google.auth.JWT({
    email,
    key: rawKey.replace(/\\n/g, "\n"),
    scopes: SCOPES,
  });

  return google.sheets({ version: "v4", auth });
}

export async function batchReadTabs(
  tabNames: string[]
): Promise<Record<string, string[][]>> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  if (!spreadsheetId) {
    throw new Error("GOOGLE_SHEETS_ID wajib diisi di .env");
  }

  const sheets = getSheetsClient();
  const ranges = tabNames.map((t) => `${t}!A:Z`);
  const res = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges,
  });

  const result: Record<string, string[][]> = {};
  const valueRanges = res.data.valueRanges ?? [];
  for (let i = 0; i < tabNames.length; i++) {
    result[tabNames[i]] = (valueRanges[i]?.values as string[][]) ?? [];
  }
  return result;
}

export async function appendRowRaw(
  tabName: string,
  values: (string | number | boolean | null)[]
): Promise<void> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  if (!spreadsheetId) {
    throw new Error("GOOGLE_SHEETS_ID wajib diisi di .env");
  }

  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tabName}!A:Z`,
    valueInputOption: "RAW",
    requestBody: {
      values: [values.map((v) => (v === null ? "" : v))],
    },
  });
}
