import { describe, expect, it } from "vitest";
import {
  hasRoleAccess,
  IDLE_TTL_SEC,
  MAX_SESSION_SEC,
  signSessionToken,
  verifySessionToken,
} from "../auth";

describe("Security: Token Lifecycle (1h idle / 6h max) & RBAC", () => {
  it("menerbitkan dan memverifikasi token 1 jam dengan benar", async () => {
    const now = Math.floor(Date.now() / 1000);
    const signed = await signSessionToken(
      {
        sub: "USR-PPIC",
        username: "ppic.bionic",
        nama: "Staf PPIC",
        peran: "PPIC",
        tokenVersion: 1,
        sessionStart: now,
      },
      now
    );
    expect(signed).not.toBeNull();
    expect(signed?.exp).toBe(now + IDLE_TTL_SEC);

    const verified = await verifySessionToken(signed!.token);
    expect(verified?.username).toBe("ppic.bionic");
    expect(verified?.peran).toBe("PPIC");
  });

  it("menolak token yang dimodifikasi (401)", async () => {
    const now = Math.floor(Date.now() / 1000);
    const signed = await signSessionToken(
      {
        sub: "USR-FG",
        username: "fg.gudang",
        nama: "Admin FG",
        peran: "WAREHOUSE_FG",
        tokenVersion: 1,
        sessionStart: now,
      },
      now
    );
    const tampered = `${signed!.token}x`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("menolak perpanjangan setelah 6 jam sejak sessionStart", async () => {
    const start = Math.floor(Date.now() / 1000) - MAX_SESSION_SEC - 10;
    const now = Math.floor(Date.now() / 1000);
    const signed = await signSessionToken(
      {
        sub: "USR-PPIC",
        username: "ppic.bionic",
        nama: "Staf PPIC",
        peran: "PPIC",
        tokenVersion: 1,
        sessionStart: start,
      },
      now
    );
    expect(signed).toBeNull();
  });

  it("menolak WAREHOUSE_FG mengakses aksi MARKETING (403), Super Admin selalu lolos", () => {
    expect(hasRoleAccess("WAREHOUSE_FG", ["MARKETING", "PPIC"])).toBe(false);
    expect(hasRoleAccess("MANAGER", ["PPIC"])).toBe(false);
    expect(hasRoleAccess("SUPER_ADMIN", ["MARKETING"])).toBe(true);
  });
});
