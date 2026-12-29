import { NextResponse } from "next/server";
import { extractSessionCookie, verifySessionToken } from "@/lib/auth";

export async function GET(req: Request) {
  const token = extractSessionCookie(req);
  if (!token) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const session = await verifySessionToken(token);
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      id: session.sub,
      username: session.username,
      nama: session.nama,
      peran: session.peran,
      sessionStart: session.sessionStart,
      exp: session.exp,
    },
  });
}
