import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { batchReadTabs, logActivity, updateRowRaw } from "@/data/sheets-client";
import {
  extractSessionCookie,
  IDLE_TTL_SEC,
  SESSION_COOKIE,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth";

const passwordSchema = z.object({
  oldPassword: z.string().min(1),
  newPassword: z.string().min(8),
});

export async function POST(req: Request) {
  const token = extractSessionCookie(req);
  const session = token ? await verifySessionToken(token) : null;
  if (!session) {
    return NextResponse.json({ error: "Belum login" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = passwordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Password baru minimal 8 karakter" },
      { status: 400 }
    );
  }

  const data = await batchReadTabs(["PENGGUNA"], { bypassCache: true });
  const rows = data.PENGGUNA ?? [];
  const idx = rows.findIndex((r, i) => i > 0 && r[0] === session.sub);
  if (idx === -1) {
    return NextResponse.json({ error: "User tidak ditemukan" }, { status: 404 });
  }

  const row = [...rows[idx]];
  const ok = await bcrypt.compare(parsed.data.oldPassword, row[4] ?? "");
  if (!ok) {
    return NextResponse.json({ error: "Password lama salah" }, { status: 400 });
  }

  const newVersion = Number(row[9] ?? 1) + 1;
  row[4] = await bcrypt.hash(parsed.data.newPassword, 10);
  row[6] = "TIDAK";
  row[9] = String(newVersion);
  row[12] = new Date().toISOString();
  row[13] = session.username;
  row[17] = String(Number(row[17] ?? 1) + 1);
  await updateRowRaw("PENGGUNA", idx + 1, row);

  await logActivity({
    username: session.username,
    peran: session.peran,
    aksi: "UPDATE",
    tab: "PENGGUNA",
    recordId: session.sub,
    alasan: "Ganti password",
  });

  const nowSec = Math.floor(Date.now() / 1000);
  const signed = await signSessionToken(
    {
      sub: session.sub,
      username: session.username,
      nama: session.nama,
      peran: session.peran,
      tokenVersion: newVersion,
      sessionStart: nowSec,
    },
    nowSec
  );

  const res = NextResponse.json({ ok: true });
  if (signed) {
    res.cookies.set(SESSION_COOKIE, signed.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: IDLE_TTL_SEC,
    });
  }
  return res;
}
