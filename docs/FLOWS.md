# Alur Operasional Keseluruhan & Per Divisi — Plant Operation

## 1. Alur Utama (6 Langkah Resmi PT. Bionic Natura)
1. **PPIC** melakukan *crosscheck* update Forecast dan stok FG.
2. **PPIC** menentukan target produksi, menyusun/men-generate jadwal produksi 1 minggu, dan menerbitkan SPK.
3. **Warehouse RM** melakukan *crosscheck* kebutuhan & ketersediaan bahan baku, lalu melakukan serah terima bahan ke Produksi.
4. **Produksi** melakukan serah terima bahan dari RM, menentukan penjadwalan pekerja di setiap shift, mengisi laporan produksi, dan melakukan serah terima produk ke FG.
5. **Warehouse FG** melakukan serah terima produk dari Produksi dan melakukan update stok FG (serta pengiriman FEFO).
6. **Marketing** melakukan update Forecast.

```mermaid
flowchart LR
  MKT["1. Marketing\nInput/Revisi Forecast\n(+ Urgent)"]
  PPIC1["2. PPIC\nKalender 1 Minggu &\nGenerate Jadwal + SPK"]
  RM["3. Warehouse RM\nCek & Serah Bahan\n(Parsial / Substitusi)"]
  PROD["4. Produksi\nTerima Bahan, Roster &\nLaporan Shift / WIP"]
  FG["5. Warehouse FG\nVerifikasi Batch &\nPengiriman FEFO"]
  PPIC2["6. PPIC\nTinjau Variance &\nTutup SPK (SELESAI)"]
  MGR["Manager\nRingkasan Real-Time,\nOEE & Audit Log"]

  MKT --> PPIC1 --> RM --> PROD --> FG --> PPIC2
  PROD -- "Ajukan Tambahan / Retur" --> RM
  PROD -- "Edit Laporan -> Verifikasi Ulang" --> FG
  PPIC1 -. "Notifikasi & Freshness" .-> MGR
  RM -.-> MGR
  PROD -.-> MGR
  FG -.-> MGR
```

## 2. Alur Detail per Divisi

### A. Marketing (`/forecast`)
1. Login → cek Ringkasan produk aktif & keterlambatan kirim.
2. Input Forecast baru (`LOG_FC`) atau revisi forecast (riwayat tersimpan).
3. Jika mendadak, centang **Urgent** → notifikasi prioritas tinggi langsung ke PPIC.

### B. PPIC (`/planning`, `/spk`, `/master`)
1. Pastikan Master Produk, Formula/BOM, Skenario Lini/Proses (`SETELAH_1_BATCH`), Mesin, & Jam Kerja lengkap di `/master`.
2. **Crosscheck Forecast vs Stok FG** di `/planning` Tab 1: sistem menampilkan tabel per produk (`Forecast Marketing` vs `Stok FG Tersedia` + `Safety Stock MTS` → `Target Produksi (pcs)` & `Usulan Batch` kelipatan `0,5` + `Status Bahan RM`) sebagai dasar penentuan target produksi.
3. Pilih minggu → centang tanggal & shift aktif → **Generate Jadwal Produksi 1 Minggu** (atau klik tanggal di kalender untuk input/edit manual).
4. Tinjau peringatan bahan kurang (jika ada) & kebutuhan Man Power 3 divisi (RM, Produksi, FG).
5. Di `/spk`: **Terbitkan SPK** (nomor otomatis, jadwal terkunci, cetak A4).
6. Tanggapi usul substitusi RM & notifikasi *Verifikasi Ulang* jika Produksi merevisi laporan.
7. Setelah seluruh hasil batch diverifikasi FG, tinjau variance rendemen (> ±5% disorot) → **Tutup SPK (`SELESAI`)**.

### C. Warehouse RM (`/gudang-rm`, `/spk`, `/planning`, `/master`)
1. Isi/edit kebutuhan Man Power RM per shift di `/planning`.
2. Kelola Master Bahan RM (`/master`) & catat mutasi masuk/keluar (`LOG_RM`) di `/gudang-rm`.
3. Saat SPK `TERBIT`: cek stok fisik → tandai `BAHAN_DICEK` atau `BAHAN_KURANG` / ajukan substitusi ke PPIC.
4. Serahkan bahan (sekaligus atau bertahap/parsial) ke Produksi.
5. Layani pengajuan **Tambahan Bahan (`KURANG`)** atau konfirmasi fisik **Pengembalian Bahan (`RETUR`)** dari Produksi.

### D. Produksi (`/produksi`, `/spk`, `/planning`, `/master`)
1. Bersama PPIC, kelola Skenario Lini, Proses, Urutan (`SETELAH_1_BATCH`), & Mesin di `/master`.
2. Di `/planning` Tab 2 & 3: setelah Jadwal Mingguan PPIC tersedia, **Generate Roster Shift & Nama Operator** (tampil `KURANG_OPERATOR` + saran pengganti aman) dan kelola pekerja/kemampuan/cuti.
3. Di `/spk`: konfirmasi **Terima Bahan** dari RM (stok `LOG_RM` berkurang); ajukan tambahan/pengembalian bahan jika perlu.
4. Di `/produksi`: input **Laporan Produksi per Shift** (1 laporan = 1 SPK × 1 shift × 1 mesin; dukung multi-hari `LANJUT`/WIP, changeover tengah shift, juldate & expired ikut tanggal packing, reject, downtime, info sisa kemasan).
5. Jika perlu koreksi laporan yang sudah diverifikasi FG → edit dengan alasan → status menjadi `MENUNGGU_VERIFIKASI_ULANG` + notifikasi ke FG & PPIC.

### E. Warehouse FG (`/gudang-fg`, `/planning`)
1. Isi/edit kebutuhan Man Power FG per shift di `/planning`.
2. Di `/gudang-fg`: verifikasi hasil batch parsial dari Produksi (dan **Verifikasi Ulang** jika ada edit pasca-verifikasi) → isi `qty_diterima`, posisi `pallet`, dan alasan jika selisih → stok `LOG_FG` bertambah/disesuaikan.
3. Catat pengiriman (`LOG_FG OUT`) mengikuti saran urutan **FEFO** (*expired* terdekat) & pantau peringatan batch < 90 hari expired.

### F. Manager & Super Admin (`/`, `/users`)
- **Manager** (read-only): pantau Ringkasan 4 Lapisan Recharts, OEE, Batch Traceability, Kalender, Notifikasi Anomali, dan tab `Log Aktivitas` di `/users`.
- **Super Admin**: seluruh akses + kelola akun 6 divisi & reset password di `/users` + *restore* data terhapus.
