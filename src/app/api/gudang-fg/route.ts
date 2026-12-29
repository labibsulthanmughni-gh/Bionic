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

const createFgSchema = z.object({
  tanggal: z.string().min(1),
  kode_produk: z.string().min(1),
  tipe: z.enum(["MASUK", "KELUAR"]),
  alasan: z.string().min(1),
  qty_pcs: z.coerce.number().int().positive(),
  kode_batch: z.string().optional().default(""),
  expired: z.string().optional().default(""),
  pallet: z.string().optional().default(""),
  keterangan: z.string().optional().default(""),
});

export async function GET(req: Request) {
  const g = await guardApi(req, ["WAREHOUSE_FG", "PPIC", "MANAGER"]);
  if ("error" in g) return g.error;

  try {
    const data = await batchReadTabs(["LOG_FG", "MASTER_PRODUK"]);
    const logs = (data.LOG_FG ?? [])
      .slice(1)
      .filter((r) => !r[14])
      .map((r) => ({
        id: r[0] ?? "",
        tanggal: r[1] ?? "",
        kode_produk: r[2] ?? "",
        tipe: r[3] ?? "MASUK",
        alasan: r[4] ?? "",
        qty_pcs: Number(r[5] ?? 0),
        kode_batch: r[6] ?? "",
        expired: r[7] ?? "",
        pallet: r[8] ?? "",
      }));

    const produkOptions = (data.MASTER_PRODUK ?? [])
      .slice(1)
      .filter((r) => !r[18])
      .map((r) => ({ kode: r[1] ?? "", nama: r[3] || r[2] || "" }));

    return NextResponse.json({ logs, produkOptions });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membaca LOG_FG" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const g = await guardApi(req, ["WAREHOUSE_FG", "PPIC"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = createFgSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data FG tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  const now = new Date().toISOString();
  const id = `FG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  try {
    await withWriteLock(`lock:fg:${d.kode_produk}`, async () => {
      if (d.tipe === "KELUAR") {
        const data = await batchReadTabs(["LOG_FG"], { bypassCache: true });
        const stok = (data.LOG_FG ?? [])
          .slice(1)
          .filter((r) => !r[14] && r[2] === d.kode_produk)
          .reduce((s, r) => {
            const q = Number(r[5] ?? 0);
            return r[3] === "KELUAR" || r[3] === "OUT" ? s - q : s + q;
          }, 0);
        if (stok - d.qty_pcs < 0) {
          throw new Error(
            `Stok FG produk ${d.kode_produk} tidak mencukupi (tersedia ${stok} pcs, diminta ${d.qty_pcs} pcs).`
          );
        }
      }

      await appendRowRaw("LOG_FG", [
        id,
        d.tanggal,
        d.kode_produk,
        d.tipe,
        d.alasan,
        d.qty_pcs,
        d.kode_batch,
        d.expired,
        d.pallet,
        d.keterangan,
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
        tab: "LOG_FG",
        recordId: id,
        nilaiBaru: `${d.kode_produk} ${d.tipe} ${d.qty_pcs} pcs`,
        alasan: d.alasan,
      });
    });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan LOG_FG" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  const g = await guardApi(req, ["WAREHOUSE_FG", "PPIC"]);
  if ("error" in g) return g.error;

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    reason?: string;
  } | null;
  if (!(body?.id && body?.reason?.trim())) {
    return NextResponse.json({ error: "ID & alasan hapus wajib diisi" }, { status: 400 });
  }

  const now = new Date().toISOString();
  await withWriteLock(`lock:fg:del:${body.id}`, async () => {
    const data = await batchReadTabs(["LOG_FG"], { bypassCache: true });
    const rows = data.LOG_FG ?? [];
    const idx = rows.findIndex((r, i) => i > 0 && r[0] === body.id);
    if (idx === -1) throw new Error("Data FG tidak ditemukan");
    const row = [...rows[idx]];
    row[14] = now;
    row[15] = g.session.username;
    row[16] = body.reason!.trim();
    row[17] = String(Number(row[17] ?? 1) + 1);
    await updateRowRaw("LOG_FG", idx + 1, row);
    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "DELETE",
      tab: "LOG_FG",
      recordId: body.id!,
      alasan: body.reason!.trim(),
    });
  });

  return NextResponse.json({ ok: true });
}
