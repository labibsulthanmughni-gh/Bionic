# Spesifikasi Fitur & Layar — Plant Operation (v4.1)

Semua layar input mengikuti **Aturan Emas CRUD**: Label di atas input, `*` merah untuk wajib, placeholder contoh pengisian, dropdown untuk nilai berulang, **Tambah + Edit (*pre-filled*) + Hapus (modal `rounded-xl` wajib alasan)**.

---

## 1. `/login` & `/ganti-password`
- Login akun divisi (6 divisi + Super Admin), proteksi 5x salah kunci 15 menit, paksa ganti password saat `wajib_ganti = YA`.

## 2. `/` — Ringkasan (Semua User)
- **4 Lapisan Visual Recharts** dengan **warna unik per variabel metrik**:
  1. **6 KPI Strip Alur Divisi** (klik menuju halaman terkait): Forecast (Sky), Jadwal (Indigo), Bahan RM (Amber), Produksi (Emerald), Stok FG (Violet), Pengiriman (Cyan).
  2. **Hero Charts**: Grafik Kumulatif Produksi vs Target & Kirim (`AreaChart`) + OEE Radial Gauge (`RadialBarChart`).
  3. **Analitik & Aksi**: Donut Chart Komposisi Reject (`PieChart`), Pareto Downtime (`BarChart`), dan Panel **Perlu Tindakan / Notifikasi Role-Scoped** (klik langsung ke layar terkait).
  4. **Kartu Produk Aktif** (dual progress bar + variance rendemen > ±5% + freshness divisi) & **Kalender Produksi Bulanan** + pencarian cepat **Batch Traceability**.

## 3. `/forecast` — Forecast Marketing (Marketing, PPIC, Super Admin; Read: Manager)
- CRUD lengkap `LOG_FC` (Tambah, Edit *pre-filled*, Hapus beralasan) + penanda **Urgent** (notifikasi prioritas tinggi ke PPIC) + riwayat revisi.

## 4. `/planning` — Penjadwalan Produksi, Roster & Man Power (3 Tab)
- **Tab 1 — Kalender & Generate Jadwal Produksi (PPIC, Super Admin; Read: Manager)**:
  - Bar **Generate Jadwal Produksi 1 Minggu** (pilih minggu → centang hari & shift aktif → generate otomatis dari target Forecast + alokasi mesin paralel + pipelining `SETELAH_1_BATCH` + jeda istirahat).
  - **Kalender Interaktif**: Klik tanggal untuk Tambah/Edit/Hapus jadwal manual + ringkasan kebutuhan **Man Power per shift untuk RM, Produksi, dan FG**.
- **Tab 2 — Generate Roster Shift & Penugasan (PPIC, Produksi, Warehouse RM, Warehouse FG, Super Admin)**:
  - Tombol **Generate Roster Shift** (3-Shift / Long-Shift, aktif setelah Jadwal 1 Minggu tersedia).
  - Filter divisi (`Warehouse RM`, `Produksi`, `Warehouse FG`), tampilkan nama operator per shift & jam masuk, tandai `KURANG_OPERATOR` + saran pengganti/lembur aman, serta Edit/Hapus penugasan sesuai divisi masing-masing.
- **Tab 3 — Pekerja & Cuti RM/Produksi/FG (Produksi, Warehouse RM, Warehouse FG, PPIC, Super Admin)**:
  - CRUD lengkap `MASTER_PEKERJA` (kolom `divisi`: `WAREHOUSE_RM`, `PRODUKSI`, `WAREHOUSE_FG`), `KEMAMPUAN`, dan `CUTI`.

## 5. `/spk` — Tracking SPK & Bahan (PPIC, Warehouse RM, Produksi, Super Admin; Read: Manager)
- **PPIC**: Terbitkan SPK (nomor otomatis), Revisi, Batal, Setujui Substitusi, Tutup (`SELESAI`), dan **Cetak A4 (`@media print`)**.
- **Warehouse RM**: Isi/Edit kolom serah bahan (`qty_diserahkan` bertahap/parsial, `qty_kurang`, `qty_lebih`, usul `substitusi_dari`), proses permintaan tambahan bahan, dan konfirmasi fisik pengembalian bahan (`RETUR` → `LOG_RM IN`).
- **Produksi**: Isi/Edit konfirmasi terima bahan (`qty_diterima` → `LOG_RM OUT`), catat `sisa_rol_info` untuk SPK berikutnya, serta ajukan **Tambahan Bahan (`KURANG`)** atau **Pengembalian Bahan (`RETUR`)** ke Warehouse RM.

## 6. `/gudang-rm` — Warehouse RM (Warehouse RM, Super Admin; Read: PPIC, Manager)
- CRUD lengkap mutasi `LOG_RM` (`AWAL`, `IN`, `OUT` — tolak stok minus), status bahan Aman/Menipis/Kurang.

## 7. `/produksi` — Laporan Produksi per Shift (Produksi, Super Admin; Read: PPIC, Manager)
- CRUD lengkap `LAPORAN_PRODUKSI`, `HASIL_BATCH` (multi-hari/WIP `LANJUT`/`SELESAI`, juldate & expired ikut tanggal packing, changeover tengah shift), `REJECT`, dan `DOWNTIME`.
- Edit laporan yang sudah diverifikasi FG → status berubah menjadi `MENUNGGU_VERIFIKASI_ULANG` + notifikasi ke Warehouse FG & PPIC.

## 8. `/gudang-fg` — Warehouse FG (Warehouse FG, Super Admin; Read: PPIC, Manager)
- Verifikasi & **Verifikasi Ulang** hasil batch parsial (`HASIL_BATCH` — qty diterima, pallet, alasan selisih).
- CRUD mutasi pengiriman `LOG_FG` dengan urutan saran **FEFO** & peringatan batch < 90 hari expired.

## 9. `/master` — Data Master Terpadu (Semua Master di Satu Laman)
Semua tab mendukung **Tambah + Edit (*pre-filled*) + Hapus (modal wajib alasan)**:
- **PPIC & Super Admin (Semua Tab)**: `Produk`, `Bahan RM`, `Formula`, `BOM`, `Satuan & Konversi`, **`Lini` (`MASTER_LINI`)**, **`Proses & Urutan` (`DETAIL_PROSES`, `URUTAN_PROSES` + `pemicu_mulai`)**, **`Mesin & Kecepatan` (`MASTER_MESIN`, `KECEPATAN_MESIN`)**, dan `Waktu, Libur & Pengaturan` (`JAM_KERJA`, `KALENDER_KERJA`, `MODE_KERJA`, `PENGATURAN`).
- **Warehouse RM**: Hanya tab `Bahan RM`.
- **Produksi**: Hanya tab `Lini`, `Proses & Urutan`, `Mesin & Kecepatan`, dan `Jam Kerja` (penyesuaian jam masuk/keluar/istirahat operator).

## 10. `/users` — Pengguna & Log Aktivitas (2 Tab)
- **Tab 1 — Kelola Pengguna (Hanya Super Admin)**: CRUD akun 6 divisi + Super Admin, reset password (cabut token), nonaktifkan akun.
- **Tab 2 — Log Aktivitas (Super Admin, Manager, PPIC)**: Audit trail `LOG_AKTIVITAS` (waktu, user, peran, aksi, tab, record, nilai lama/baru, alasan) + pencarian & filter.
