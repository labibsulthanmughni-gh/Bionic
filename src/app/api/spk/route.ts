import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendRowRaw,
  batchReadTabs,
  logActivity,
  updateRowRaw,
} from "@/data/sheets-client";
import { withWriteLock } from "@/data/write-lock";
import {
  formatNomorSpk,
  isValidSpkTransition,
  type SpkStatus,
} from "@/domain/ppic-formulas";
import { guardApi } from "@/lib/api-guard";

const createSpkSchema = z.object({
  kode_produk: z.string().min(1),
  kode_formula: z.string().min(1),
  batch: z.coerce.number().positive(),
  total_rencana_pcs: z.coerce.number().int().positive(),
  mulai: z.string().min(1),
  selesai: z.string().min(1),
});

const patchSpkSchema = z.object({
  id: z.string().min(1),
  status: z.enum([
    "TERBIT",
    "BAHAN_KURANG",
    "BAHAN_DICEK",
    "MENUNGGU_PERSETUJUAN_RM",
    "BAHAN_DITERIMA",
    "DIPROSES",
    "MENUNGGU_FG",
    "SELESAI",
    "BATAL",
  ]),
  alasan: z.string().optional().default(""),
});

export async function GET(req: Request) {
  const g = await guardApi(req, [
    "PPIC",
    "WAREHOUSE_RM",
    "PRODUKSI",
    "MANAGER",
  ]);
  if ("error" in g) return g.error;

  try {
    const data = await batchReadTabs(["SPK", "MASTER_PRODUK", "MASTER_FORMULA"]);
    const spkList = (data.SPK ?? [])
      .slice(1)
      .filter((r) => !r[15])
      .map((r) => ({
        id: r[0] ?? "",
        no_spk: r[1] ?? "",
        kode_produk: r[3] ?? "",
        kode_formula: r[4] ?? "",
        batch: Number(r[5] ?? 0),
        total_rencana_pcs: Number(r[6] ?? 0),
        mulai: r[7] ?? "",
        selesai: r[8] ?? "",
        status: r[9] ?? "TERBIT",
      }));

    const produkOptions = (data.MASTER_PRODUK ?? [])
      .slice(1)
      .filter((r) => !r[18])
      .map((r) => ({ kode: r[1] ?? "", nama: r[3] || r[2] || "" }));

    const formulaOptions = (data.MASTER_FORMULA ?? [])
      .slice(1)
      .filter((r) => !r[9])
      .map((r) => ({
        kode_formula: r[1] ?? "",
        kode_produk: r[2] ?? "",
      }));

    return NextResponse.json({ spkList, produkOptions, formulaOptions });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membaca SPK" },
      { status: 500 }
    );
  }
}

/** Hanya PPIC & Super Admin yang boleh menerbitkan SPK (ADR-004) */
export async function POST(req: Request) {
  const g = await guardApi(req, ["PPIC"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = createSpkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data SPK tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  const now = new Date();
  const id = `SPK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  try {
    let noSpk = "";
    await withWriteLock("lock:spk:create", async () => {
      const data = await batchReadTabs(["SPK", "BOM", "MASTER_RM"], {
        bypassCache: true,
      });
      const existingCount = (data.SPK ?? []).slice(1).length;
      noSpk = formatNomorSpk({
        urutanBulan: existingCount + 1,
        kodeProduk: d.kode_produk,
        beratBatchKg: 47,
        kodeFormula: d.kode_formula,
        bulan: now.getMonth() + 1,
      });

      await appendRowRaw("SPK", [
        id,
        noSpk,
        `JOB-${id}`,
        d.kode_produk,
        d.kode_formula,
        d.batch,
        d.total_rencana_pcs,
        d.mulai,
        d.selesai,
        "TERBIT",
        0,
        now.toISOString(),
        g.session.username,
        "",
        "",
        "",
        "",
        "",
        1,
      ]);

      // Estafet PPIC -> RM: otomatis buat baris SPK_BAHAN dari BOM * batch
      const bomItems = (data.BOM ?? [])
        .slice(1)
        .filter((r) => !r[9] && r[1] === d.kode_formula);
      for (const b of bomItems) {
        const qtyRencana =
          b[4] === "PER_PCS"
            ? Number(b[3] ?? 0) * d.total_rencana_pcs
            : Number(b[3] ?? 0) * d.batch;
        await appendRowRaw("SPK_BAHAN", [
          `SB-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
          id,
          b[2],
          "BAHAN_BAKU",
          qtyRencana,
          "",
          "",
          0,
          0,
          "",
          "MENUNGGU_RM",
          "",
          now.toISOString(),
          g.session.username,
          "",
          "",
          "",
          "",
          "",
          1,
        ]);
      }

      await logActivity({
        username: g.session.username,
        peran: g.session.peran,
        aksi: "CREATE",
        tab: "SPK",
        recordId: id,
        nilaiBaru: noSpk,
      });
    });

    return NextResponse.json({ ok: true, id, no_spk: noSpk }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menerbitkan SPK" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const g = await guardApi(req, ["PPIC", "WAREHOUSE_RM", "PRODUKSI"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = patchSpkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  const now = new Date().toISOString();

  try {
    await withWriteLock(`lock:spk:${d.id}`, async () => {
      const data = await batchReadTabs(["SPK"], { bypassCache: true });
      const rows = data.SPK ?? [];
      const idx = rows.findIndex((r, i) => i > 0 && r[0] === d.id);
      if (idx === -1) throw new Error("SPK tidak ditemukan");

      const row = [...rows[idx]];
      const currentStatus = (row[9] ?? "TERBIT") as SpkStatus;
      if (!isValidSpkTransition(currentStatus, d.status)) {
        throw new Error(
          `Perpindahan status SPK ${currentStatus} -> ${d.status} tidak diizinkan.`
        );
      }

      row[9] = d.status;
      row[13] = now;
      row[14] = g.session.username;
      row[18] = String(Number(row[18] ?? 1) + 1);
      await updateRowRaw("SPK", idx + 1, row);

      await logActivity({
        username: g.session.username,
        peran: g.session.peran,
        aksi: "UPDATE",
        tab: "SPK",
        recordId: d.id,
        nilaiLama: currentStatus,
        nilaiBaru: d.status,
        alasan: d.alasan,
      });
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal update status SPK" },
      { status: 400 }
    );
  }
}
