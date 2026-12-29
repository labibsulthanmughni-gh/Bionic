import { Redis } from "@upstash/redis";
import { google } from "googleapis";

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];
const CACHE_TTL_SEC = 15;

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!(url && token)) return null;
  return new Redis({ url, token });
}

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

/** Prevent spreadsheet formula injection (=, +, -, @, tab, CR) */
export function sanitizeCell(
  val: string | number | boolean | null
): string | number | boolean {
  if (val === null || val === undefined) return "";
  if (typeof val === "string" && /^[=+\-@\t\r]/.test(val)) {
    return `'${val}`;
  }
  return val;
}

export async function invalidateTabsCache(tabNames: string[]): Promise<void> {
  const redis = getRedis();
  if (!redis || tabNames.length === 0) return;
  await Promise.all(tabNames.map((t) => redis.del(`sheets:tab:${t}`)));
}

export async function batchReadTabs(
  tabNames: string[],
  options?: { bypassCache?: boolean }
): Promise<Record<string, string[][]>> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  if (!spreadsheetId) {
    throw new Error("GOOGLE_SHEETS_ID wajib diisi di .env");
  }

  const redis = options?.bypassCache ? null : getRedis();
  const result: Record<string, string[][]> = {};
  const missingTabs: string[] = [];

  if (redis) {
    const cached = await Promise.all(
      tabNames.map((t) => redis.get<string[][]>(`sheets:tab:${t}`))
    );
    for (let i = 0; i < tabNames.length; i++) {
      if (cached[i]) {
        result[tabNames[i]] = cached[i] as string[][];
      } else {
        missingTabs.push(tabNames[i]);
      }
    }
  } else {
    missingTabs.push(...tabNames);
  }

  if (missingTabs.length > 0) {
    const sheets = getSheetsClient();
    const res = await sheets.spreadsheets.values.batchGet({
      spreadsheetId,
      ranges: missingTabs.map((t) => `${t}!A:Z`),
    });

    const valueRanges = res.data.valueRanges ?? [];
    for (let i = 0; i < missingTabs.length; i++) {
      const rows = (valueRanges[i]?.values as string[][]) ?? [];
      result[missingTabs[i]] = rows;
      if (redis) {
        await redis.set(`sheets:tab:${missingTabs[i]}`, rows, {
          ex: CACHE_TTL_SEC,
        });
      }
    }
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
      values: [values.map(sanitizeCell)],
    },
  });
  await invalidateTabsCache([tabName]);
}

export async function updateRowRaw(
  tabName: string,
  rowIndex1Based: number,
  values: (string | number | boolean | null)[]
): Promise<void> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  if (!spreadsheetId) {
    throw new Error("GOOGLE_SHEETS_ID wajib diisi di .env");
  }

  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${tabName}!A${rowIndex1Based}:Z${rowIndex1Based}`,
    valueInputOption: "RAW",
    requestBody: {
      values: [values.map(sanitizeCell)],
    },
  });
  await invalidateTabsCache([tabName]);
}

export async function logActivity(entry: {
  username: string;
  peran: string;
  aksi: "LOGIN" | "LOGOUT" | "CREATE" | "UPDATE" | "DELETE" | "RESTORE" | "GENERATE";
  tab: string;
  recordId: string;
  nilaiLama?: string;
  nilaiBaru?: string;
  alasan?: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const id = `LOG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  await appendRowRaw("LOG_AKTIVITAS", [
    id,
    now,
    entry.username,
    entry.peran,
    entry.aksi,
    entry.tab,
    entry.recordId,
    entry.nilaiLama ?? "",
    entry.nilaiBaru ?? "",
    entry.alasan ?? "",
    now,
    entry.username,
    "",
    "",
    "",
    "",
    "",
    1,
  ]);
}
