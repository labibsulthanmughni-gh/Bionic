import { google } from "googleapis";

const AUDIT_COLS = [
  "created_at",
  "created_by",
  "updated_at",
  "updated_by",
  "deleted_at",
  "deleted_by",
  "delete_reason",
  "version",
];

const SHEET_HEADERS: Record<string, string[]> = {
  PENGGUNA: [
    "id",
    "username",
    "nama",
    "peran",
    "password_hash",
    "status",
    "wajib_ganti",
    "gagal_login",
    "terkunci_sampai",
    "token_version",
    ...AUDIT_COLS,
  ],
  MASTER_PRODUK: [
    "id",
    "kode_produk",
    "nama",
    "nama_singkat",
    "kategori",
    "kategori_order",
    "neto_gr",
    "rendemen",
    "safety_stock_pcs",
    "kode_lini",
    "pcs_per_karton",
    "karton_per_pallet",
    "masa_expired_hari",
    "status",
    ...AUDIT_COLS,
  ],
  MASTER_RM: [
    "id",
    "kode_rm",
    "nama",
    "kategori",
    "satuan_dasar",
    "safety_stock",
    "status",
    ...AUDIT_COLS,
  ],
  MASTER_FORMULA: [
    "id",
    "kode_formula",
    "kode_produk",
    "status",
    "keterangan",
    ...AUDIT_COLS,
  ],
  BOM: ["id", "kode_formula", "kode_rm", "qty", "basis", ...AUDIT_COLS],
  MASTER_SATUAN: ["id", "kode_satuan", "nama", "status", ...AUDIT_COLS],
  KONVERSI: [
    "id",
    "jenis_item",
    "kode_item",
    "satuan",
    "faktor_ke_satuan_dasar",
    ...AUDIT_COLS,
  ],
  DETAIL_PROSES: [
    "id",
    "kode_proses",
    "nama",
    "cara_hitung",
    "nilai",
    "operator_per_mesin",
    "jumlah_mesin",
    "status",
    ...AUDIT_COLS,
  ],
  URUTAN_PROSES: [
    "id",
    "kode_lini",
    "urutan",
    "kode_proses",
    "jeda_jam",
    "pemicu_mulai",
    ...AUDIT_COLS,
  ],
  MASTER_LINI: ["id", "kode_lini", "nama", "status", ...AUDIT_COLS],
  MASTER_MESIN: [
    "id",
    "kode_mesin",
    "nama",
    "operator_per_mesin",
    "status",
    "kode_proses",
    ...AUDIT_COLS,
  ],
  KECEPATAN_MESIN: [
    "id",
    "kode_mesin",
    "kode_produk",
    "pcs_per_menit",
    "menit_ganti",
    ...AUDIT_COLS,
  ],
  JAM_KERJA: [
    "id",
    "shift",
    "mulai",
    "selesai",
    "istirahat_menit",
    "istirahat_mulai",
    "istirahat_selesai",
    ...AUDIT_COLS,
  ],
  KALENDER_KERJA: ["id", "tanggal", "libur", "keterangan", ...AUDIT_COLS],
  MODE_KERJA: ["id", "tanggal_mulai", "tanggal_selesai", "mode", ...AUDIT_COLS],
  MASTER_PEKERJA: [
    "id",
    "id_pekerja",
    "nama",
    "grup",
    "status",
    "divisi",
    ...AUDIT_COLS,
  ],
  KEMAMPUAN: ["id", "id_pekerja", "kode_mesin_atau_proses", ...AUDIT_COLS],
  CUTI: [
    "id",
    "id_pekerja",
    "tanggal_mulai",
    "tanggal_selesai",
    "alasan",
    ...AUDIT_COLS,
  ],
  ROSTER: [
    "id",
    "tanggal",
    "id_pekerja",
    "shift_atau_libur",
    "mode",
    ...AUDIT_COLS,
  ],
  PENUGASAN: [
    "id",
    "tanggal",
    "shift",
    "job_id",
    "kode_mesin_atau_proses",
    "id_pekerja",
    ...AUDIT_COLS,
  ],
  LOG_FC: [
    "id",
    "tanggal_kirim",
    "kode_produk",
    "qty_pcs",
    "harga",
    "is_urgent",
    ...AUDIT_COLS,
  ],
  LOG_RM: [
    "id",
    "tanggal",
    "kode_rm",
    "tipe",
    "alasan",
    "qty",
    "spk_id",
    "keterangan",
    ...AUDIT_COLS,
  ],
  LOG_FG: [
    "id",
    "tanggal",
    "kode_produk",
    "tipe",
    "alasan",
    "qty_pcs",
    "kode_batch",
    "expired",
    "pallet",
    "keterangan",
    ...AUDIT_COLS,
  ],
  PENJADWALAN: [
    "id",
    "tanggal",
    "shift",
    "kode_produk",
    "batch",
    "status",
    "mesin",
    "deadline",
    "prioritas",
    ...AUDIT_COLS,
  ],
  JADWAL_PROSES: [
    "id",
    "job_id",
    "kode_proses",
    "mesin",
    "operator",
    "mulai",
    "selesai",
    "sumber",
    ...AUDIT_COLS,
  ],
  AGENDA: [
    "id",
    "tanggal",
    "shift",
    "kegiatan",
    "man_power",
    "divisi",
    ...AUDIT_COLS,
  ],
  SPK: [
    "id",
    "no_spk",
    "job_id",
    "kode_produk",
    "kode_formula",
    "batch",
    "total_rencana_pcs",
    "mulai",
    "selesai",
    "status",
    "revisi",
    ...AUDIT_COLS,
  ],
  SPK_BAHAN: [
    "id",
    "spk_id",
    "kode_rm",
    "kategori",
    "qty_rencana",
    "qty_diserahkan",
    "qty_diterima",
    "qty_kurang",
    "qty_lebih",
    "substitusi_dari",
    "status_persetujuan",
    "sisa_rol_info",
    ...AUDIT_COLS,
  ],
  LAPORAN_PRODUKSI: [
    "id",
    "spk_id",
    "tanggal",
    "shift",
    "kode_mesin",
    "henti_terencana_menit",
    "man_power",
    "sampel_qc_pcs",
    "trial_pcs",
    "status_lanjut",
    "keterangan",
    ...AUDIT_COLS,
  ],
  HASIL_BATCH: [
    "id",
    "laporan_id",
    "kode_batch",
    "juldate",
    "nomor_batch",
    "tanggal_packing",
    "expired",
    "karton",
    "pcs_receh",
    "total_pcs",
    "status_verifikasi",
    "qty_diterima",
    "alasan_selisih",
    "pallet",
    ...AUDIT_COLS,
  ],
  REJECT: ["id", "laporan_id", "jenis", "qty", "satuan", ...AUDIT_COLS],
  DOWNTIME: [
    "id",
    "laporan_id",
    "mulai",
    "selesai",
    "penyebab",
    "keterangan",
    ...AUDIT_COLS,
  ],
  LOG_AKTIVITAS: [
    "id",
    "waktu",
    "username",
    "peran",
    "aksi",
    "tab",
    "record_id",
    "nilai_lama",
    "nilai_baru",
    "alasan",
    ...AUDIT_COLS,
  ],
  PENGATURAN: ["id", "kunci", "nilai", ...AUDIT_COLS],
};

async function main() {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!(spreadsheetId && email && rawKey)) {
    throw new Error("Variabel GOOGLE_SHEETS_* wajib diisi di .env");
  }

  const auth = new google.auth.JWT({
    email,
    key: rawKey.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const sheets = google.sheets({ version: "v4", auth });

  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const existing = new Set(
    (meta.data.sheets ?? []).map((s) => s.properties?.title).filter(Boolean)
  );

  const toCreate = Object.keys(SHEET_HEADERS).filter((t) => !existing.has(t));
  if (toCreate.length > 0) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: toCreate.map((title) => ({ addSheet: { properties: { title } } })),
      },
    });
  }

  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: {
      valueInputOption: "RAW",
      data: Object.entries(SHEET_HEADERS).map(([tab, headers]) => ({
        range: `${tab}!A1`,
        values: [headers],
      })),
    },
  });

  console.log(`Setup selesai: ${Object.keys(SHEET_HEADERS).length} tab siap.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
