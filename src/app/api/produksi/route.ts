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

const createReportSchema = z.object({
  spk_id: z.string().min(1),
  tanggal: z.string().min(1),
  shift: z.string().min(1),
  kode_mesin: z.string().min(1),
  kode_batch: z.string().min(1),
  karton: z.coerce.number().int().min(0),
  pcs_receh: z.coerce.number().int().min(0).default(0),
  total_pcs: z.coerce.number().int().min(0),
  status_lanjut: z.enum(["LANJUT", "SELESAI"]).default("LANJUT"),
  keterangan: z.string().optional().default(""),
});

export async function GET(req: Request) {
  const g = await guardApi(req, ["PRODUKSI", "PPIC", "WAREHOUSE_FG", "MANAGER"]);
  if ("error" in g) return g.error;

  const data = await batchReadTabs(["LAPORAN_PRODUKSI", "HASIL_BATCH"]);
  const batches = (data.HASIL_BATCH ?? [])
    .slice(1)
    .filter((r) => !r[18])
    .map((r) => ({
      id: r[0] ?? "",
      laporan_id: r[1] ?? "",
      kode_batch: r[2] ?? "",
      karton: Number(r[7] ?? 0),
      pcs_receh: Number(r[8] ?? 0),
      total_pcs: Number(r[9] ?? 0),
      status_verifikasi: r[10] ?? "MENUNGGU_FG",
      qty_diterima: Number(r[11] ?? 0),
      pallet: r[13] ?? "",
    }));

  return NextResponse.json({ batches });
}

export async function POST(req: Request) {
  const g = await guardApi(req, ["PRODUKSI", "PPIC"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = createReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data laporan tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  const now = new Date().toISOString();
  const lapId = `LAP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const batchId = `BCH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  await withWriteLock(`lock:prod:${d.spk_id}`, async () => {
    await appendRowRaw("LAPORAN_PRODUKSI", [
      lapId,
      d.spk_id,
      d.tanggal,
      d.shift,
      d.kode_mesin,
      0,
      2,
      0,
      0,
      d.status_lanjut,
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

    await appendRowRaw("HASIL_BATCH", [
      batchId,
      lapId,
      d.kode_batch,
      "",
      "",
      d.tanggal,
      "",
      d.karton,
      d.pcs_receh,
      d.total_pcs,
      "MENUNGGU_FG",
      "",
      "",
      "",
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
      tab: "LAPORAN_PRODUKSI",
      recordId: lapId,
      nilaiBaru: `Batch ${d.kode_batch} (${d.total_pcs} pcs)`,
    });
  });

  return NextResponse.json({ ok: true, laporan_id: lapId, batch_id: batchId }, { status: 201 });
}

/** Edit hasil batch pasca-verifikasi FG -> otomatis ubah ke MENUNGGU_VERIFIKASI_ULANG (ADR-004) */
export async function PATCH(req: Request) {
  const g = await guardApi(req, ["PRODUKSI", "PPIC"]);
  if ("error" in g) return g.error;

  const body = (await req.json().catch(() => null)) as {
    batch_id?: string;
    karton?: number;
    total_pcs?: number;
    alasan?: string;
  } | null;

  if (!(body?.batch_id && body?.alasan?.trim())) {
    return NextResponse.json(
      { error: "batch_id dan alasan koreksi wajib diisi" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  let triggeredReverify = false;

  await withWriteLock(`lock:batch:${body.batch_id}`, async () => {
    const data = await batchReadTabs(["HASIL_BATCH"], { bypassCache: true });
    const rows = data.HASIL_BATCH ?? [];
    const idx = rows.findIndex((r, i) => i > 0 && r[0] === body.batch_id);
    if (idx === -1) throw new Error("Batch tidak ditemukan");

    const row = [...rows[idx]];
    const prevStatus = row[10];
    if (body.karton !== undefined) row[7] = String(body.karton);
    if (body.total_pcs !== undefined) row[9] = String(body.total_pcs);
    if (prevStatus === "TERVERIFIKASI") {
      row[10] = "MENUNGGU_VERIFIKASI_ULANG";
      triggeredReverify = true;
    }
    row[16] = now;
    row[17] = g.session.username;
    row[21] = String(Number(row[21] ?? 1) + 1);
    await updateRowRaw("HASIL_BATCH", idx + 1, row);

    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "UPDATE",
      tab: "HASIL_BATCH",
      recordId: body.batch_id!,
      nilaiLama: prevStatus,
      nilaiBaru: row[10],
      alasan: body.alasan!.trim(),
    });
  });

  return NextResponse.json({
    ok: true,
    triggeredReverify,
    message: triggeredReverify
      ? "Status berubah menjadi MENUNGGU_VERIFIKASI_ULANG (notifikasi ke FG & PPIC)."
      : "Laporan diperbarui.",
  });
}
