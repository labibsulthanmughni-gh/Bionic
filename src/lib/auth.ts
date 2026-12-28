import { SignJWT, jwtVerify } from "jose";

export type UserRole =
  | "PPIC"
  | "Marketing"
  | "Gudang RM"
  | "Produksi"
  | "Gudang FG"
  | "Manager";

export interface SessionPayload {
  username: string;
  nama: string;
  peran: UserRole;
  tokenVersion: number;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET ?? "dev-secret-change-in-production";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(getSecretKey());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

export function hasRoleAccess(
  userRole: UserRole,
  allowedRoles: UserRole[]
): boolean {
  return allowedRoles.includes(userRole);
}
