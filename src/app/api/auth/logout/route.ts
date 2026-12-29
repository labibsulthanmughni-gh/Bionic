import { NextResponse } from "next/server";
import { batchReadTabs, logActivity, updateRowRaw } from "@/data/sheets-client";
import {
  extractSessionCookie,
  SESSION_COOKIE,
  verifySessionToken,
} from "@/lib/auth";

export async function POST(req: Request) {
  const token = extractSessionCookie(req);
  if (token) {
    const session = await verifySessionToken(token);
    if (session) {
      try {
        const data = await batchReadTabs(["PENGGUNA"], { bypassCache: true });
        const rows = data.PENGGUNA ?? [];
        const idx = rows.findIndex((r, i) => i > 0 && r[0] === session.sub);
        if (idx !== -1) {
          const row = [...rows[idx]];
          row[9] = String(Number(row[9] ?? 1) + 1); // Naikkan token_version -> cabut token lama
          row[12] = new Date().toISOString();
          row[13] = session.username;
          row[17] = String(Number(row[17] ?? 1) + 1);
          await updateRowRaw("PENGGUNA", idx + 1, row);
        }
        await logActivity({
          username: session.username,
          peran: session.peran,
          aksi: "LOGOUT",
          tab: "PENGGUNA",
          recordId: session.sub,
        });
      } catch {
        // Tetap hapus cookie walau Sheets sementara gagal
      }
    }
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}
