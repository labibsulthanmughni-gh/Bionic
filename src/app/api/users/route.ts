import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendRowRaw,
  batchReadTabs,
  logActivity,
  updateRowRaw,
} from "@/data/sheets-client";
import { withWriteLock } from "@/data/write-lock";
import { guardApi } from "@/lib/api-guard";

const createUserSchema = z.object({
  username: z.string().min(3),
  nama: z.string().min(1),
  peran: z.enum([
    "SUPER_ADMIN",
    "MANAGER",
    "PPIC",
    "MARKETING",
    "WAREHOUSE_RM",
    "PRODUKSI",
    "WAREHOUSE_FG",
  ]),
  password: z.string().min(8).default("Bionic2026!"),
});

export async function GET(req: Request) {
  const g = await guardApi(req, ["SUPER_ADMIN", "MANAGER", "PPIC"]);
  if ("error" in g) return g.error;

  const data = await batchReadTabs(["PENGGUNA", "LOG_AKTIVITAS"]);
  const logs = (data.LOG_AKTIVITAS ?? [])
    .slice(1)
    .reverse()
    .slice(0, 100)
    .map((r) => ({
      id: r[0] ?? "",
      waktu: r[1] ?? "",
      username: r[2] ?? "",
      peran: r[3] ?? "",
      aksi: r[4] ?? "",
      tab: r[5] ?? "",
      record_id: r[6] ?? "",
      alasan: r[9] ?? "",
    }));

  const users =
    g.session.peran === "SUPER_ADMIN"
      ? (data.PENGGUNA ?? [])
          .slice(1)
          .filter((r) => !r[14])
          .map((r) => ({
            id: r[0] ?? "",
            username: r[1] ?? "",
            nama: r[2] ?? "",
            peran: r[3] ?? "",
            status: r[5] ?? "ACTIVE",
            wajib_ganti: r[6] ?? "TIDAK",
          }))
      : [];

  return NextResponse.json({ users, logs });
}

export async function POST(req: Request) {
  const g = await guardApi(req, ["SUPER_ADMIN"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data pengguna tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  const id = `USR-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const now = new Date().toISOString();
  const hash = await bcrypt.hash(d.password, 10);

  await withWriteLock("lock:users:create", async () => {
    await appendRowRaw("PENGGUNA", [
      id,
      d.username,
      d.nama,
      d.peran,
      hash,
      "ACTIVE",
      "YA",
      0,
      "",
      1,
      now,
      g.session.username,
      "",
      "",
      "",
      "",
      "",
      1,
    ]);
    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "CREATE",
      tab: "PENGGUNA",
      recordId: id,
      nilaiBaru: `${d.username} (${d.peran})`,
    });
  });

  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(req: Request) {
  const g = await guardApi(req, ["SUPER_ADMIN"]);
  if ("error" in g) return g.error;

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    resetPassword?: boolean;
    status?: "ACTIVE" | "INACTIVE";
  } | null;
  if (!body?.id) {
    return NextResponse.json({ error: "ID wajib diisi" }, { status: 400 });
  }

  const now = new Date().toISOString();
  await withWriteLock(`lock:users:${body.id}`, async () => {
    const data = await batchReadTabs(["PENGGUNA"], { bypassCache: true });
    const rows = data.PENGGUNA ?? [];
    const idx = rows.findIndex((r, i) => i > 0 && r[0] === body.id);
    if (idx === -1) throw new Error("User tidak ditemukan");

    const row = [...rows[idx]];
    if (body.resetPassword) {
      row[4] = await bcrypt.hash("Bionic2026!", 10);
      row[6] = "YA";
      row[9] = String(Number(row[9] ?? 1) + 1); // Cabut token aktif
    }
    if (body.status) {
      row[5] = body.status;
      if (body.status === "INACTIVE") {
        row[9] = String(Number(row[9] ?? 1) + 1);
      }
    }
    row[12] = now;
    row[13] = g.session.username;
    row[17] = String(Number(row[17] ?? 1) + 1);
    await updateRowRaw("PENGGUNA", idx + 1, row);

    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "UPDATE",
      tab: "PENGGUNA",
      recordId: body.id!,
      alasan: body.resetPassword ? "Reset password & cabut sesi" : `Ubah status ${body.status}`,
    });
  });

  return NextResponse.json({ ok: true });
}
