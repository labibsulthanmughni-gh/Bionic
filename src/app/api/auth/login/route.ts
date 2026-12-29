import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  batchReadTabs,
  logActivity,
  updateRowRaw,
} from "@/data/sheets-client";
import {
  IDLE_TTL_SEC,
  SESSION_COOKIE,
  signSessionToken,
  type UserRole,
} from "@/lib/auth";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: "BAD_REQUEST", error: "Username dan password wajib diisi." },
      { status: 400 }
    );
  }

  const { username, password } = parsed.data;
  const now = new Date();
  const nowSec = Math.floor(now.getTime() / 1000);

  try {
    const data = await batchReadTabs(["PENGGUNA"], { bypassCache: true });
    const rows = data.PENGGUNA ?? [];
    const idx = rows.findIndex(
      (r, i) => i > 0 && r[1] === username && !r[14]
    );

    if (idx === -1) {
      return NextResponse.json(
        { code: "UNAUTHORIZED", error: "Username atau password salah." },
        { status: 401 }
      );
    }

    const row = [...rows[idx]];
    const status = row[5] ?? "ACTIVE";
    if (status !== "ACTIVE") {
      return NextResponse.json(
        { code: "FORBIDDEN", error: "Akun dinonaktifkan. Hubungi Super Admin." },
        { status: 403 }
      );
    }

    const lockedUntil = row[8] ? new Date(row[8]).getTime() : 0;
    if (lockedUntil > now.getTime()) {
      const sisaMnt = Math.ceil((lockedUntil - now.getTime()) / 60_000);
      return NextResponse.json(
        {
          code: "LOCKED",
          error: `Akun terkunci setelah 5x salah password. Coba lagi dalam ${sisaMnt} menit.`,
        },
        { status: 429 }
      );
    }

    const passwordHash = row[4] ?? "";
    const valid = await bcrypt.compare(password, passwordHash);

    if (!valid) {
      const gagal = Number(row[7] ?? 0) + 1;
      row[7] = String(gagal);
      if (gagal >= 5) {
        row[8] = new Date(now.getTime() + 15 * 60_000).toISOString();
      }
      row[12] = now.toISOString();
      row[13] = username;
      row[17] = String(Number(row[17] ?? 1) + 1);
      await updateRowRaw("PENGGUNA", idx + 1, row);

      return NextResponse.json(
        {
          code: "UNAUTHORIZED",
          error:
            gagal >= 5
              ? "5x salah password. Akun dikunci selama 15 menit."
              : `Username atau password salah (${gagal}/5).`,
        },
        { status: 401 }
      );
    }

    // Login berhasil -> reset counter gagal
    if (Number(row[7] ?? 0) > 0 || row[8]) {
      row[7] = "0";
      row[8] = "";
      row[12] = now.toISOString();
      row[13] = username;
      row[17] = String(Number(row[17] ?? 1) + 1);
      await updateRowRaw("PENGGUNA", idx + 1, row);
    }

    const peran = row[3] as UserRole;
    const signed = await signSessionToken(
      {
        sub: row[0],
        username: row[1],
        nama: row[2],
        peran,
        tokenVersion: Number(row[9] ?? 1),
        sessionStart: nowSec,
      },
      nowSec
    );

    if (!signed) {
      return NextResponse.json({ error: "Gagal membuat sesi" }, { status: 500 });
    }

    await logActivity({
      username,
      peran,
      aksi: "LOGIN",
      tab: "PENGGUNA",
      recordId: row[0],
      alasan: "Login berhasil",
    });

    const res = NextResponse.json({
      ok: true,
      user: { username: row[1], nama: row[2], peran },
      wajib_ganti: row[6] === "YA",
      exp: signed.exp,
    });

    res.cookies.set(SESSION_COOKIE, signed.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: IDLE_TTL_SEC,
    });

    return res;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal login" },
      { status: 500 }
    );
  }
}
