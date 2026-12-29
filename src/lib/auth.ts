import { SignJWT, jwtVerify } from "jose";

export type UserRole =
  | "SUPER_ADMIN"
  | "MANAGER"
  | "PPIC"
  | "MARKETING"
  | "WAREHOUSE_RM"
  | "PRODUKSI"
  | "WAREHOUSE_FG";

export interface SessionPayload {
  sub: string;
  username: string;
  nama: string;
  peran: UserRole;
  tokenVersion: number;
  sessionStart: number; // Unix seconds when login started
  exp?: number;
}

export const SESSION_COOKIE = "bionic_session";
export const IDLE_TTL_SEC = 3600; // 1 jam idle
export const MAX_SESSION_SEC = 21_600; // 6 jam absolut

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET wajib disetel di environment production");
  }
  return new TextEncoder().encode(secret ?? "dev-secret-change-in-production");
}

export async function signSessionToken(
  payload: Omit<SessionPayload, "exp">,
  nowSec = Math.floor(Date.now() / 1000)
): Promise<{ token: string; exp: number } | null> {
  const absoluteEnd = payload.sessionStart + MAX_SESSION_SEC;
  if (nowSec >= absoluteEnd) return null;

  const exp = Math.min(nowSec + IDLE_TTL_SEC, absoluteEnd);
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt(nowSec)
    .setExpirationTime(exp)
    .sign(getSecretKey());

  return { token, exp };
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.username !== "string" ||
      typeof payload.peran !== "string" ||
      typeof payload.sessionStart !== "number"
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      username: payload.username,
      nama: String(payload.nama ?? payload.username),
      peran: payload.peran as UserRole,
      tokenVersion: Number(payload.tokenVersion ?? 1),
      sessionStart: payload.sessionStart,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function hasRoleAccess(
  userRole: UserRole,
  allowedRoles: UserRole[]
): boolean {
  if (userRole === "SUPER_ADMIN") return true;
  return allowedRoles.includes(userRole);
}

export function isSameOriginMutation(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!(origin && host)) return true; // Non-browser clients / same-site
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function extractSessionCookie(req: Request): string | null {
  const cookieHeader = req.headers.get("cookie") ?? "";
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === SESSION_COOKIE) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}
