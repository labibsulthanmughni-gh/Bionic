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

const createRmLogSchema = z.object({
  tanggal: z.string().min(1),
  kode_rm: z.string().min(1),
  tipe: z.enum(["AWAL", "IN", "OUT"]),
  alasan: z.string().min(1),
  qty: z.coerce.number().positive(),
  spk_id: z.string().optional().default(""),
  keterangan: z.string().optional().default(""),
});

export async function GET(req: Request) {
  const g = await guardApi(req, ["WAREHOUSE_RM", "PPIC", "MANAGER"]);
  if ("error" in g) return g.error;

  const data = await batchReadTabs(["LOG_RM", "MASTER_RM"]);
  const logs = (data.LOG_RM ?? [])
    .slice(1)
    .filter((r) => !r[12])
    .map((r) => ({
      id: r[0] ?? "",
      tanggal: r[1] ?? "",
      kode_rm: r[2] ?? "",
      tipe: r[3] ?? "IN",
      alasan: r[4] ?? "",
      qty: Number(r[5] ?? 0),
      spk_id: r[6] ?? "",
      keterangan: r[7] ?? "",
    }));

  return NextResponse.json({ logs });
}

export async function POST(req: Request) {
  const g = await guardApi(req, ["WAREHOUSE_RM", "PPIC"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = createRmLogSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data mutasi RM tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  const today = new Date().toISOString().slice(0, 10);
  if (d.tanggal > today) {
    return NextResponse.json(
      { error: "Tanggal transaksi tidak boleh di masa depan" },
      { status: 400 }
    );
  }

  const id = `RM-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const now = new Date().toISOString();

  try {
    await withWriteLock(`lock:rm:${d.kode_rm}`, async () => {
      const data = await batchReadTabs(["LOG_RM"], { bypassCache: true });
      const activeRows = (data.LOG_RM ?? [])
        .slice(1)
        .filter((r) => !r[12] && r[2] === d.kode_rm);

      if (d.tipe === "AWAL" && activeRows.some((r) => r[3] === "AWAL")) {
        throw new Error("Stok AWAL hanya boleh diisi sekali per bahan RM.");
      }

      const currentStock = activeRows.reduce((sum, r) => {
        const q = Number(r[5] ?? 0);
        return r[3] === "OUT" ? sum - q : sum + q;
      }, 0);

      if (d.tipe === "OUT" && currentStock - d.qty < 0) {
        throw new Error(
          `Stok RM ${d.kode_rm} tidak cukup (sisa ${currentStock}, diminta ${d.qty}).`
        );
      }

      await appendRowRaw("LOG_RM", [
        id,
        d.tanggal,
        d.kode_rm,
        d.tipe,
        d.alasan,
        d.qty,
        d.spk_id,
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
        tab: "LOG_RM",
        recordId: id,
        nilaiBaru: `${d.kode_rm} ${d.tipe} ${d.qty}`,
        alasan: d.alasan,
      });
    });

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan mutasi RM" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  const g = await guardApi(req, ["WAREHOUSE_RM", "PPIC"]);
  if ("error" in g) return g.error;

  const body = (await req.json().catch(() => null)) as {
    id?: string;
    reason?: string;
  } | null;
  if (!(body?.id && body?.reason?.trim())) {
    return NextResponse.json({ error: "ID dan alasan hapus wajib diisi" }, { status: 400 });
  }

  const now = new Date().toISOString();
  await withWriteLock(`lock:rm:del:${body.id}`, async () => {
    const data = await batchReadTabs(["LOG_RM"], { bypassCache: true });
    const rows = data.LOG_RM ?? [];
    const idx = rows.findIndex((r, i) => i > 0 && r[0] === body.id);
    if (idx === -1) throw new Error("Data tidak ditemukan");
    const row = [...rows[idx]];
    row[12] = now;
    row[13] = g.session.username;
    row[14] = body.reason!.trim();
    row[15] = String(Number(row[15] ?? 1) + 1);
    await updateRowRaw("LOG_RM", idx + 1, row);
    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "DELETE",
      tab: "LOG_RM",
      recordId: body.id!,
      alasan: body.reason!.trim(),
    });
  });

  return NextResponse.json({ ok: true });
}
