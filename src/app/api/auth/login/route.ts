import { NextResponse } from "next/server";
import { z } from "zod";
import { signSessionToken } from "@/lib/auth";

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Username dan password wajib diisi" },
      { status: 400 }
    );
  }

  const token = await signSessionToken({
    username: parsed.data.username,
    nama: parsed.data.username,
    peran: "Manager",
    tokenVersion: 1,
  });

  const res = NextResponse.json({ ok: true, username: parsed.data.username });
  res.cookies.set("bionic_session", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 3600,
  });
  return res;
}
