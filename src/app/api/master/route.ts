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

const createProdukSchema = z.object({
  type: z.literal("PRODUK"),
  kode_produk: z.string().min(1),
  nama: z.string().min(1),
  nama_singkat: z.string().min(1),
  kategori: z.string().min(1),
  kategori_order: z.enum(["MTO", "MTS"]),
  neto_gr: z.coerce.number().positive(),
  pcs_per_karton: z.coerce.number().int().positive(),
});

const createRmSchema = z.object({
  type: z.literal("RM"),
  kode_rm: z.string().min(1),
  nama: z.string().min(1),
  kategori: z.string().min(1),
  satuan_dasar: z.string().min(1),
  safety_stock: z.coerce.number().min(0),
});

const createFormulaSchema = z.object({
  type: z.literal("FORMULA"),
  kode_formula: z.string().min(1),
  kode_produk: z.string().min(1),
  keterangan: z.string().optional().default(""),
});

const createBomSchema = z.object({
  type: z.literal("BOM"),
  kode_formula: z.string().min(1),
  kode_rm: z.string().min(1),
  qty: z.coerce.number().positive(),
  basis: z.enum(["PER_BATCH", "PER_PCS"]).default("PER_BATCH"),
});

const createSatuanSchema = z.object({
  type: z.literal("SATUAN"),
  kode_satuan: z.string().min(1),
  nama: z.string().min(1),
});

const createMesinSchema = z.object({
  type: z.literal("MESIN"),
  kode_mesin: z.string().min(1),
  nama: z.string().min(1),
  operator_per_mesin: z.coerce.number().int().positive(),
});

const createKalenderSchema = z.object({
  type: z.literal("KALENDER"),
  tanggal: z.string().min(1),
  libur: z.enum(["YA", "TIDAK"]).default("YA"),
  keterangan: z.string().min(1),
});

const createPekerjaSchema = z.object({
  type: z.literal("PEKERJA"),
  id_pekerja: z.string().min(1),
  nama: z.string().min(1),
  grup: z.enum(["A", "B", "C", "D"]),
});

const createJamKerjaSchema = z.object({
  type: z.literal("JAM_KERJA"),
  shift: z.string().min(1),
  mulai: z.string().min(1),
  selesai: z.string().min(1),
  istirahat_menit: z.coerce.number().int().min(0),
});

const createPenggunaSchema = z.object({
  type: z.literal("PENGGUNA"),
  username: z.string().min(1),
  nama: z.string().min(1),
  peran: z.enum([
    "PPIC",
    "Marketing",
    "Gudang RM",
    "Produksi",
    "Gudang FG",
    "Manager",
  ]),
});

const postSchema = z.discriminatedUnion("type", [
  createProdukSchema,
  createRmSchema,
  createFormulaSchema,
  createBomSchema,
  createSatuanSchema,
  createMesinSchema,
  createKalenderSchema,
  createPekerjaSchema,
  createJamKerjaSchema,
  createPenggunaSchema,
]);

const patchSchema = z.object({
  type: z.enum(["PRODUK", "RM"]),
  id: z.string().min(1),
  kode: z.string().min(1),
  nama: z.string().min(1),
  nama_singkat: z.string().optional(),
  kategori: z.string().min(1),
  kategori_order: z.enum(["MTO", "MTS"]).optional(),
  neto_gr: z.coerce.number().optional(),
  pcs_per_karton: z.coerce.number().optional(),
  satuan_dasar: z.string().optional(),
  safety_stock: z.coerce.number().optional(),
});

const deleteSchema = z.object({
  type: z.enum(["PRODUK", "RM"]),
  id: z.string().min(1),
  reason: z.string().min(1),
});

export async function GET(req: Request) {
  const g = await guardApi(req, [
    "PPIC",
    "WAREHOUSE_RM",
    "PRODUKSI",
    "MARKETING",
    "WAREHOUSE_FG",
    "MANAGER",
  ]);
  if ("error" in g) return g.error;

  try {
    const data = await batchReadTabs([
      "MASTER_PRODUK",
      "MASTER_RM",
      "MASTER_FORMULA",
      "BOM",
      "MASTER_SATUAN",
      "MASTER_MESIN",
      "KALENDER_KERJA",
      "MASTER_PEKERJA",
      "JAM_KERJA",
      "MASTER_LINI",
    ]);
    const produkRows = (data.MASTER_PRODUK ?? [])
      .slice(1)
      .filter((r) => !r[18])
      .map((r) => ({
        id: r[0] ?? "",
        kode_produk: r[1] ?? "",
        nama: r[2] ?? "",
        nama_singkat: r[3] ?? "",
        kategori: r[4] ?? "",
        kategori_order: r[5] ?? "MTO",
        neto_gr: Number(r[6] ?? 0),
        pcs_per_karton: Number(r[10] ?? 0),
        status: r[13] ?? "ACTIVE",
      }));

    const rmRows = (data.MASTER_RM ?? [])
      .slice(1)
      .filter((r) => !r[11])
      .map((r) => ({
        id: r[0] ?? "",
        kode_rm: r[1] ?? "",
        nama: r[2] ?? "",
        kategori: r[3] ?? "",
        satuan_dasar: r[4] ?? "GRAM",
        safety_stock: Number(r[5] ?? 0),
        status: r[6] ?? "ACTIVE",
      }));

    const formulaRows = (data.MASTER_FORMULA ?? [])
      .slice(1)
      .filter((r) => !r[9])
      .map((r) => ({
        id: r[0] ?? "",
        kode_formula: r[1] ?? "",
        kode_produk: r[2] ?? "",
        status: r[3] ?? "ACTIVE",
        keterangan: r[4] ?? "",
      }));

    const bomRows = (data.BOM ?? [])
      .slice(1)
      .filter((r) => !r[9])
      .map((r) => ({
        id: r[0] ?? "",
        kode_formula: r[1] ?? "",
        kode_rm: r[2] ?? "",
        qty: Number(r[3] ?? 0),
        basis: r[4] ?? "PER_BATCH",
      }));

    const satuanRows = (data.MASTER_SATUAN ?? [])
      .slice(1)
      .filter((r) => !r[8])
      .map((r) => ({
        id: r[0] ?? "",
        kode_satuan: r[1] ?? "",
        nama: r[2] ?? "",
        status: r[3] ?? "ACTIVE",
      }));

    const mesinRows = (data.MASTER_MESIN ?? [])
      .slice(1)
      .filter((r) => !r[9])
      .map((r) => ({
        id: r[0] ?? "",
        kode_mesin: r[1] ?? "",
        nama: r[2] ?? "",
        operator_per_mesin: Number(r[3] ?? 1),
        status: r[4] ?? "ACTIVE",
      }));

    const kalenderRows = (data.KALENDER_KERJA ?? [])
      .slice(1)
      .filter((r) => !r[8])
      .map((r) => ({
        id: r[0] ?? "",
        tanggal: r[1] ?? "",
        libur: r[2] ?? "YA",
        keterangan: r[3] ?? "",
      }));

    const pekerjaRows = (data.MASTER_PEKERJA ?? [])
      .slice(1)
      .filter((r) => !r[9])
      .map((r) => ({
        id: r[0] ?? "",
        id_pekerja: r[1] ?? "",
        nama: r[2] ?? "",
        grup: r[3] ?? "A",
        status: r[4] ?? "ACTIVE",
      }));

    const jamKerjaRows = (data.JAM_KERJA ?? [])
      .slice(1)
      .filter((r) => !r[9])
      .map((r) => ({
        id: r[0] ?? "",
        shift: r[1] ?? "",
        mulai: r[2] ?? "",
        selesai: r[3] ?? "",
        istirahat_menit: Number(r[4] ?? 60),
      }));

    const liniRows = (data.MASTER_LINI ?? [])
      .slice(1)
      .filter((r) => !r[8])
      .map((r) => ({
        id: r[0] ?? "",
        kode_lini: r[1] ?? "",
        nama: r[2] ?? "",
        status: r[3] ?? "ACTIVE",
      }));

    return NextResponse.json({
      produk: produkRows,
      rm: rmRows,
      formula: formulaRows,
      bom: bomRows,
      satuan: satuanRows,
      mesin: mesinRows,
      kalender: kalenderRows,
      pekerja: pekerjaRows,
      jamKerja: jamKerjaRows,
      lini: liniRows,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membaca Sheets" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const g = await guardApi(req, ["PPIC", "WAREHOUSE_RM", "PRODUKSI"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data tidak valid", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  // Batasi hak tulis per peran pada master data
  if (g.session.peran === "WAREHOUSE_RM" && parsed.data.type !== "RM") {
    return NextResponse.json(
      { error: "Warehouse RM hanya dapat mengubah Master Bahan RM." },
      { status: 403 }
    );
  }
  if (
    g.session.peran === "PRODUKSI" &&
    !["MESIN", "JAM_KERJA", "PEKERJA"].includes(parsed.data.type)
  ) {
    return NextResponse.json(
      { error: "Produksi hanya dapat mengubah Mesin, Jam Kerja, atau Pekerja." },
      { status: 403 }
    );
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID().slice(0, 8).toUpperCase();

  try {
    if (parsed.data.type === "PRODUK") {
      const d = parsed.data;
      await withWriteLock("lock:master:produk", () =>
        appendRowRaw("MASTER_PRODUK", [
          id,
          d.kode_produk,
          d.nama,
          d.nama_singkat,
          d.kategori,
          d.kategori_order,
          d.neto_gr,
          1,
          0,
          d.kategori,
          d.pcs_per_karton,
          "",
          365,
          "ACTIVE",
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "RM") {
      const d = parsed.data;
      await withWriteLock("lock:master:rm", () =>
        appendRowRaw("MASTER_RM", [
          id,
          d.kode_rm,
          d.nama,
          d.kategori,
          d.satuan_dasar,
          d.safety_stock,
          "ACTIVE",
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "FORMULA") {
      const d = parsed.data;
      await withWriteLock("lock:master:formula", () =>
        appendRowRaw("MASTER_FORMULA", [
          id,
          d.kode_formula,
          d.kode_produk,
          "ACTIVE",
          d.keterangan,
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "BOM") {
      const d = parsed.data;
      await withWriteLock("lock:master:bom", () =>
        appendRowRaw("BOM", [
          id,
          d.kode_formula,
          d.kode_rm,
          d.qty,
          d.basis,
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "SATUAN") {
      const d = parsed.data;
      await withWriteLock("lock:master:satuan", () =>
        appendRowRaw("MASTER_SATUAN", [
          id,
          d.kode_satuan,
          d.nama,
          "ACTIVE",
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "MESIN") {
      const d = parsed.data;
      await withWriteLock("lock:master:mesin", () =>
        appendRowRaw("MASTER_MESIN", [
          id,
          d.kode_mesin,
          d.nama,
          d.operator_per_mesin,
          "ACTIVE",
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "KALENDER") {
      const d = parsed.data;
      await withWriteLock("lock:master:kalender", () =>
        appendRowRaw("KALENDER_KERJA", [
          id,
          d.tanggal,
          d.libur,
          d.keterangan,
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "PEKERJA") {
      const d = parsed.data;
      await withWriteLock("lock:master:pekerja", () =>
        appendRowRaw("MASTER_PEKERJA", [
          id,
          d.id_pekerja,
          d.nama,
          d.grup,
          "ACTIVE",
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else if (parsed.data.type === "JAM_KERJA") {
      const d = parsed.data;
      await withWriteLock("lock:master:jamkerja", () =>
        appendRowRaw("JAM_KERJA", [
          id,
          d.shift,
          d.mulai,
          d.selesai,
          d.istirahat_menit,
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    } else {
      const d = parsed.data;
      await withWriteLock("lock:master:pengguna", () =>
        appendRowRaw("PENGGUNA", [
          id,
          d.username,
          d.nama,
          d.peran,
          "TEMP_HASH",
          "ACTIVE",
          "YA",
          0,
          "",
          1,
          now,
          "ppic",
          "",
          "",
          "",
          "",
          "",
          1,
        ])
      );
    }

    await logActivity({
      username: g.session.username,
      peran: g.session.peran,
      aksi: "CREATE",
      tab: parsed.data.type,
      recordId: id,
    });

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan data" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const g = await guardApi(req, ["PPIC", "WAREHOUSE_RM"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data edit tidak valid" }, { status: 400 });
  }

  const d = parsed.data;
  const tab = d.type === "PRODUK" ? "MASTER_PRODUK" : "MASTER_RM";
  const now = new Date().toISOString();

  try {
    await withWriteLock(`lock:master:${d.type.toLowerCase()}`, async () => {
      const data = await batchReadTabs([tab]);
      const rows = data[tab] ?? [];
      const idx = rows.findIndex((r, i) => i > 0 && r[0] === d.id);
      if (idx === -1) throw new Error("Data tidak ditemukan");

      const row = [...rows[idx]];
      if (d.type === "PRODUK") {
        row[1] = d.kode;
        row[2] = d.nama;
        row[3] = d.nama_singkat ?? row[3];
        row[4] = d.kategori;
        row[5] = d.kategori_order ?? row[5];
        row[6] = String(d.neto_gr ?? row[6]);
        row[10] = String(d.pcs_per_karton ?? row[10]);
        row[16] = now;
        row[17] = "ppic";
        row[21] = String(Number(row[21] ?? 1) + 1);
      } else {
        row[1] = d.kode;
        row[2] = d.nama;
        row[3] = d.kategori;
        row[4] = d.satuan_dasar ?? row[4];
        row[5] = String(d.safety_stock ?? row[5]);
        row[9] = now;
        row[10] = "ppic";
        row[14] = String(Number(row[14] ?? 1) + 1);
      }
      await updateRowRaw(tab, idx + 1, row);
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mengubah data" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const g = await guardApi(req, ["PPIC", "WAREHOUSE_RM"]);
  if ("error" in g) return g.error;

  const body = await req.json().catch(() => null);
  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Alasan hapus wajib diisi" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const tab = d.type === "PRODUK" ? "MASTER_PRODUK" : "MASTER_RM";
  const now = new Date().toISOString();

  try {
    await withWriteLock(`lock:master:${d.type.toLowerCase()}`, async () => {
      const data = await batchReadTabs([tab]);
      const rows = data[tab] ?? [];
      const idx = rows.findIndex((r, i) => i > 0 && r[0] === d.id);
      if (idx === -1) throw new Error("Data tidak ditemukan");

      const row = [...rows[idx]];
      if (d.type === "PRODUK") {
        row[18] = now;
        row[19] = "ppic";
        row[20] = d.reason;
        row[21] = String(Number(row[21] ?? 1) + 1);
      } else {
        row[11] = now;
        row[12] = "ppic";
        row[13] = d.reason;
        row[14] = String(Number(row[14] ?? 1) + 1);
      }
      await updateRowRaw(tab, idx + 1, row);
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menghapus data" },
      { status: 500 }
    );
  }
}
