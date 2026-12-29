import { NextResponse } from "next/server";
import { batchReadTabs } from "@/data/sheets-client";
import {
  extractSessionCookie,
  IDLE_TTL_SEC,
  SESSION_COOKIE,
  signSessionToken,
  verifySessionToken,
} from "@/lib/auth";

export async function POST(req: Request) {
  const token = extractSessionCookie(req);
  if (!token) {
    return NextResponse.json({ code: "UNAUTHORIZED", error: "Belum login" }, { status: 401 });
  }

  const session = await verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ code: "UNAUTHORIZED", error: "Token kedaluwarsa" }, { status: 401 });
  }

  // Cocokkan token_version & status aktif di PENGGUNA
  const data = await batchReadTabs(["PENGGUNA"]);
  const userRow = (data.PENGGUNA ?? [])
    .slice(1)
    .find((r) => r[0] === session.sub && !r[14]);

  if (
    !userRow ||
    userRow[5] !== "ACTIVE" ||
    Number(userRow[9] ?? 1) !== session.tokenVersion
  ) {
    return NextResponse.json(
      { code: "UNAUTHORIZED", error: "Sesi telah dicabut" },
      { status: 401 }
    );
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const refreshed = await signSessionToken(
    {
      sub: session.sub,
      username: session.username,
      nama: session.nama,
      peran: session.peran,
      tokenVersion: session.tokenVersion,
      sessionStart: session.sessionStart,
    },
    nowSec
  );

  if (!refreshed) {
    return NextResponse.json(
      {
        code: "SESSION_MAX_EXCEEDED",
        error: "Batas sesi online 6 jam tercapai. Silakan login ulang.",
      },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true, exp: refreshed.exp });
  res.cookies.set(SESSION_COOKIE, refreshed.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.min(IDLE_TTL_SEC, refreshed.exp - nowSec),
  });
  return res;
}
