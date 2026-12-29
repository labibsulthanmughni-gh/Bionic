import { NextResponse } from "next/server";
import { batchReadTabs } from "@/data/sheets-client";
import {
  extractSessionCookie,
  hasRoleAccess,
  isSameOriginMutation,
  type SessionPayload,
  type UserRole,
  verifySessionToken,
} from "@/lib/auth";

export async function guardApi(
  req: Request,
  allowedRoles: UserRole[]
): Promise<{ session: SessionPayload } | { error: NextResponse }> {
  const isMutation = ["POST", "PATCH", "PUT", "DELETE"].includes(req.method);
  if (isMutation && !isSameOriginMutation(req)) {
    return {
      error: NextResponse.json(
        { code: "FORBIDDEN", error: "Asal permintaan tidak valid (CSRF)." },
        { status: 403 }
      ),
    };
  }

  const token = extractSessionCookie(req);
  const session = token ? await verifySessionToken(token) : null;
  if (!session) {
    return {
      error: NextResponse.json(
        { code: "UNAUTHORIZED", error: "Sesi tidak valid atau kedaluwarsa." },
        { status: 401 }
      ),
    };
  }

  // Cocokkan token_version & status aktif (menggunakan Redis cache 15 dtk)
  const data = await batchReadTabs(["PENGGUNA"]);
  const userRow = (data.PENGGUNA ?? [])
    .slice(1)
    .find((r) => r[0] === session.sub && !r[14]);

  if (
    !userRow ||
    userRow[5] !== "ACTIVE" ||
    Number(userRow[9] ?? 1) !== session.tokenVersion
  ) {
    return {
      error: NextResponse.json(
        { code: "UNAUTHORIZED", error: "Sesi telah dicabut atau akun nonaktif." },
        { status: 401 }
      ),
    };
  }

  if (!hasRoleAccess(session.peran, allowedRoles)) {
    return {
      error: NextResponse.json(
        { code: "FORBIDDEN", error: `Peran ${session.peran} tidak memiliki akses.` },
        { status: 403 }
      ),
    };
  }

  return { session };
}
