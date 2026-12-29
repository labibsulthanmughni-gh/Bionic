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

const forecastSchema = z.object({
  type: z.literal("FORECAST"),
  tanggal_kirim: z.string().min(1),
  kode_produk: z.string().min(1),
  qty_pcs: z.coerce.number().int().min(0),
  harga: z.coerce.number().min(0).optional().default(0),
  is_urgent: z.boolean().optional().default(false),
});

const jadwalSchema = z.object({
  type: z.literal("JADWAL"),
  tanggal: z.string().min(1),
  shift: z.string().min(1),
  kode_produk: z.string().min(1),
  batch: z.coerce.number().positive(),
  status: z.string().min(1),
  mesin: z.string().min(1),
  deadline: z.string().optional().default(""),
  prioritas: z.coerce.number().int().min(1).default(1),
});

const postSchema = z.discriminatedUnion("type", [forecastSchema, jadwalSchema]);

const patchSchema = z.object({
  type: z.enum(["FORECAST", "JADWAL"]),
  id: z.string().min(1),
  tanggal: z.string().min(1),
  kode_produk: z.string().min(1),
  qty_pcs: z.coerce.number().optional(),
  harga: z.coerce.number().optional(),
  is_urgent: z.boolean().optional(),
  shift: z.string().optional(),
  batch: z.coerce.number().optional(),
  mesin: z.string().optional(),
  status: z.string().optional(),
});

const deleteSchema = z.object({
  type: z.enum(["FORECAST", "JADWAL"]),
  id: z.string().min(1),
  reason: z.string().min(1),
});

export async function GET(req: Request) {
  const g = await guardApi(req, [
    "PPIC",
    "MARKETING",
    "PRODUKSI",
    "WAREHOUSE_RM",
    "WAREHOUSE_FG",
    "MANAGER",
  ]);
  if ("error" in g) return g.error;

  try {
    const data = await batchReadTabs(["LOG_FC", "PENJADWALAN", "MASTER_PRODUK"]);
    const forecast = (data.LOG_FC ?? [])
      .slice(1)
      .filter((r) => !r[10])
      .map((r) => ({
        id: r[0] ?? "",
        tanggal_kirim: r[1] ?? "",
        kode_produk: r[2] ?? "",
        qty_pcs: Number(r[3] ?? 0),
        harga: Number(r[4] ?? 0),
        is_urgent: r[5] === "YA",
      }));

    const jadwal = (data.PENJADWALAN ?? [])
      .slice(1)
      .filter((r) => !r[13])
      .map((r) => ({
        id: r[0] ?? "",
        tanggal: r[1] ?? "",
        shift: r[2] ?? "",
        kode_produk: r[3] ?? "",
        batch: Number(r[4] ?? 0),
        status: r[5] ?? "RENCANA",
        mesin: r[6] ?? "",
        deadline: r[7] ?? "",
        prioritas: Number(r[8] ?? 1),
      }));

    const produkOptions = (data.MASTER_PRODUK ?? [])
      .slice(1)
      .filter((r) => !r[18])
      .map((r) => ({ kode: r[1] ?? "", nama: r[3] || r[2] || "" }));

    return NextResponse.json({ forecast, jadwal, produkOptions });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membaca Sheets" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  }

  const allowed =
    parsed.data.type === "FORECAST" ? (["MARKETING", "PPIC"] as const) : (["PPIC"] as const);
  const g = await guardApi(req, [...allowed]);
  if ("error" in g) return g.error;

  const now = new Date().toISOString();
  const id = crypto.randomUUID().slice(0, 8).toUpperCase();

  try {
    if (parsed.data.type === "FORECAST") {
      const d = parsed.data;
      await withWriteLock("lock:planning:fc", async () => {
        await appendRowRaw("LOG_FC", [
          id,
          d.tanggal_kirim,
          d.kode_produk,
          d.qty_pcs,
          d.harga,
          d.is_urgent ? "YA" : "TIDAK",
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
          tab: "LOG_FC",
          recordId: id,
          nilaiBaru: `${d.kode_produk} ${d.qty_pcs} pcs${d.is_urgent ? " [URGENT]" : ""}`,
        });
      });
    } else {
      const d = parsed.data;
      await withWriteLock("lock:planning:jadwal", async () => {
        await appendRowRaw("PENJADWALAN", [
          id,
          d.tanggal,
          d.shift,
          d.kode_produk,
          d.batch,
          d.status,
          d.mesin,
          d.deadline,
          d.prioritas,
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
          tab: "PENJADWALAN",
          recordId: id,
          nilaiBaru: `${d.tanggal} ${d.shift} ${d.kode_produk} (${d.batch} batch)`,
        });
      });
    }
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan data" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data edit tidak valid" }, { status: 400 });
  }

  const allowed =
    parsed.data.type === "FORECAST" ? (["MARKETING", "PPIC"] as const) : (["PPIC"] as const);
  const g = await guardApi(req, [...allowed]);
  if ("error" in g) return g.error;

  const d = parsed.data;
  const tab = d.type === "FORECAST" ? "LOG_FC" : "PENJADWALAN";
  const now = new Date().toISOString();

  await withWriteLock(`lock:planning:${d.type.toLowerCase()}`, async () => {
    const data = await batchReadTabs([tab], { bypassCache: true });
    const rows = data[tab] ?? [];
    const idx = rows.findIndex((r, i) => i > 0 && r[0] === d.id);
    if (idx === -1) throw new Error("Data tidak ditemukan");

    const row = [...rows[idx]];
    if (d.type === "FORECAST") {
      row[1] = d.tanggal;
      row[2] = d.kode_produk;
      row[3] = String(d.qty_pcs ?? row[3]);
      row[4] = String(d.harga ?? row[4]);
      row[5] = d.is_urgent ? "YA" : "TIDAK";
      row[8] = now;
      row[9] = g.session.username;
      row[13] = String(Number(row[13] ?? 1) + 1);
    } else {
      row[1] = d.tanggal;
      row[2] = d.shift ?? row[2];
      row[3] = d.kode_produk;
      row[4] = String(d.batch ?? row[4]);
      row[5] = d.status ?? row[5];
      row[6] = d.mesin ?? row[6];
      row[11] = now;
      row[12] = g.session.username;
      row[16] = String(Number(row[16] ?? 1) + 1);
    }
    await updateRowRaw(tab, idx + 1, row);
    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "UPDATE",
      tab,
      recordId: d.id,
    });
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Alasan hapus wajib diisi" }, { status: 400 });
  }

  const allowed =
    parsed.data.type === "FORECAST" ? (["MARKETING", "PPIC"] as const) : (["PPIC"] as const);
  const g = await guardApi(req, [...allowed]);
  if ("error" in g) return g.error;

  const d = parsed.data;
  const tab = d.type === "FORECAST" ? "LOG_FC" : "PENJADWALAN";
  const now = new Date().toISOString();

  await withWriteLock(`lock:planning:${d.type.toLowerCase()}`, async () => {
    const data = await batchReadTabs([tab], { bypassCache: true });
    const rows = data[tab] ?? [];
    const idx = rows.findIndex((r, i) => i > 0 && r[0] === d.id);
    if (idx === -1) throw new Error("Data tidak ditemukan");

    const row = [...rows[idx]];
    if (d.type === "FORECAST") {
      row[10] = now;
      row[11] = g.session.username;
      row[12] = d.reason;
      row[13] = String(Number(row[13] ?? 1) + 1);
    } else {
      row[13] = now;
      row[14] = g.session.username;
      row[15] = d.reason;
      row[16] = String(Number(row[16] ?? 1) + 1);
    }
    await updateRowRaw(tab, idx + 1, row);
    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "DELETE",
      tab,
      recordId: d.id,
      alasan: d.reason,
    });
  });
  return NextResponse.json({ ok: true });
}
