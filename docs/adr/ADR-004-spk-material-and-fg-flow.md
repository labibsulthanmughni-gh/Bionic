# ADR-004: Alur SPK, Bahan Parsial, Tambahan/Pengembalian, WIP, & Verifikasi FG

- **Status**: Disetujui (29 Desember 2026)
- **Konteks**: Di lantai produksi PT. Bionic Natura, 1 SPK sering berjalan lintas hari/shift, bahan diserahkan bertahap, sering muncul permintaan tambahan bahan dari Produksi ke RM, kemasan sisa dipakai lanjut untuk SPK berikutnya, dan laporan produksi kadang perlu direvisi setelah diverifikasi FG.
- **Keputusan**:
  1. **Column-Level RBAC SPK**: Hanya PPIC (dan Super Admin) yang menerbitkan, merevisi header, membatalkan, menyetujui substitusi, dan menutup SPK (`SELESAI`). RM, Produksi, dan FG hanya mengisi/mengedit kolom bagiannya masing-masing.
  2. **Serah Bahan Parsial & Pengajuan Tambahan/Pengembalian (Two-Step Handshake)**:
     - RM dapat menyerahkan bahan bertahap; Produksi mulai proses setelah konfirmasi tahap pertama.
     - Produksi dapat mengajukan **Tambahan Bahan (`KURANG`)** → notifikasi ke RM → RM serah → Produksi terima (`LOG_RM OUT`).
     - Produksi dapat mengajukan **Pengembalian Bahan (`RETUR`)** → notifikasi ke RM → RM konfirmasi fisik diterima (`LOG_RM IN`).
     - Sisa **bahan kemasan** (rol/karton) dipakai lanjut untuk SPK berikutnya (dicatat per SPK, tidak masuk `LOG_RM`).
  3. **SPK Multi-Hari, WIP Menginap & Changeover**:
     - Laporan shift memakai `LANJUT` (dengan catatan WIP) hingga shift terakhir `SELESAI`; hasil parsial tiap shift langsung dapat diverifikasi FG.
     - WIP yang dipacking besoknya mendapat `juldate` & `expired` sesuai tanggal packing pada SPK yang sama.
     - 1 Laporan = 1 SPK × 1 shift × 1 mesin (mendukung changeover di tengah shift).
  4. **Edit Laporan Pasca-Verifikasi FG**: Produksi tetap boleh mengedit (wajib alasan) → status batch berubah menjadi `MENUNGGU_VERIFIKASI_ULANG` + notifikasi otomatis ke Warehouse FG & PPIC.
  5. **FEFO & Variance Rendemen**: Pengiriman FG memprioritaskan `expired` terdekat (peringatan < 90 hari); selisih hasil aktual SPK vs target > ±5% disorot untuk Manager & PPIC.
  6. **Estafet Pre-filled Handover (1-Click Verify / Adjust)**:
     - **PPIC → RM**: Terbit SPK otomatis menghasilkan baris `SPK_BAHAN` dari `BOM × batch` (`qty_rencana`). RM tinggal klik **Sesuai** atau **Adjust**.
     - **RM → Produksi**: `qty_diserahkan` otomatis *pre-filled* ke Produksi. Klik **Sesuai** langsung memotong `LOG_RM`; jika Produksi **Adjust (selisih)**, status menjadi `MENUNGGU_PERSETUJUAN_RM` (notifikasi RM & PPIC) dan stok `LOG_RM` baru terpotong setelah RM menyetujui selisihnya.
     - **Produksi → FG**: `HASIL_BATCH` otomatis *pre-filled* ke antrean FG. FG isi pallet lalu klik **Sesuai** atau **Adjust** (wajib alasan) → langsung memakai angka aktual FG sebagai stok `LOG_FG` + notifikasi selisih ke PPIC & Produksi.
