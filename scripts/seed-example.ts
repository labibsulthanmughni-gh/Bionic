import bcrypt from "bcryptjs";
import { appendRowRaw, batchReadTabs } from "../src/data/sheets-client";

const DEMO_USERS = [
  { username: "admin.bionic", nama: "Super Admin", peran: "SUPER_ADMIN" },
  { username: "manager.plant", nama: "Plant Manager", peran: "MANAGER" },
  { username: "ppic.bionic", nama: "Staf PPIC", peran: "PPIC" },
  { username: "mkt.bionic", nama: "Staf Marketing", peran: "MARKETING" },
  { username: "rm.gudang", nama: "Admin Warehouse RM", peran: "WAREHOUSE_RM" },
  { username: "prod.shift1", nama: "Leader Produksi", peran: "PRODUKSI" },
  { username: "fg.gudang", nama: "Admin Warehouse FG", peran: "WAREHOUSE_FG" },
] as const;

async function main() {
  const defaultPassword = process.env.SEED_DEMO_PASSWORD ?? "Bionic2026!";
  const hash = await bcrypt.hash(defaultPassword, 10);
  const now = new Date().toISOString();

  const existing = await batchReadTabs(
    ["PENGGUNA", "MASTER_LINI", "JAM_KERJA"],
    { bypassCache: true }
  );

  const existingUsernames = new Set(
    (existing.PENGGUNA ?? []).slice(1).map((r) => r[1])
  );

  for (const u of DEMO_USERS) {
    if (existingUsernames.has(u.username)) continue;
    await appendRowRaw("PENGGUNA", [
      `USR-${u.peran.slice(0, 4)}`,
      u.username,
      u.nama,
      u.peran,
      hash,
      "ACTIVE",
      "TIDAK",
      0,
      "",
      1,
      now,
      "seed",
      "",
      "",
      "",
      "",
      "",
      1,
    ]);
  }

  const existingLini = new Set(
    (existing.MASTER_LINI ?? []).slice(1).map((r) => r[1])
  );
  for (const [kode, nama] of [
    ["BROWNIES", "Lini Brownies Crispy"],
    ["KERIPIK", "Lini Keripik Ubi"],
  ]) {
    if (existingLini.has(kode)) continue;
    await appendRowRaw("MASTER_LINI", [
      `LN-${kode.slice(0, 3)}`,
      kode,
      nama,
      "ACTIVE",
      now,
      "seed",
      "",
      "",
      "",
      "",
      "",
      1,
    ]);
  }

  const existingJam = new Set(
    (existing.JAM_KERJA ?? []).slice(1).map((r) => r[1])
  );
  for (const [shift, mulai, selesai, mnt, im, is] of [
    ["1", "06:30", "14:30", 60, "12:00", "13:00"],
    ["2", "14:30", "22:30", 60, "18:00", "19:00"],
    ["3", "22:30", "06:30", 60, "02:00", "03:00"],
    ["L1", "06:30", "18:30", 60, "12:00", "13:00"],
    ["L2", "18:30", "06:30", 60, "00:00", "01:00"],
  ] as const) {
    if (existingJam.has(shift)) continue;
    await appendRowRaw("JAM_KERJA", [
      `JK-${shift}`,
      shift,
      mulai,
      selesai,
      mnt,
      im,
      is,
      now,
      "seed",
      "",
      "",
      "",
      "",
      "",
      1,
    ]);
  }

  console.log(
    `Seed selesai. 7 akun demo siap (password: ${defaultPassword}).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
