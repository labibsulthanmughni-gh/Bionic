# PRD: Plant Operation (PT. Bionic Natura)

**Versi**: 4.1 (Final Planning — Tersinkronisasi Penuh)  
**Tanggal**: 29 Desember 2026  
**Status**: Menunggu Persetujuan Final Tahap 1

---

## 1. Tujuan & Ruang Lingkup
Aplikasi web **Plant Operation** untuk mengelola seluruh operasional pabrik PT. Bionic Natura secara *end-to-end*: Forecast, Penjadwalan Produksi + Roster & Man Power (RM, Produksi, FG), Tracking SPK & Bahan, Laporan Produksi per Shift, Verifikasi & Pengiriman FG (FEFO), Data Master Terpadu, Kelola Pengguna & Audit Log, serta Ringkasan Visual Real-Time.

### Di Luar Ruang Lingkup v1
- Modul Maintenance & QC terpisah (sampel QC & trial tetap dicatat di Laporan Produksi).
- Modul Purchasing / PO pembelian bahan (peringatan bahan kurang tetap tampil).
- Export CSV / PDF terpisah (ditunda ke versi berikutnya; cetak SPK A4 via `@media print` tetap termasuk v1).

---

## 2. Arsitektur Teknis
- **Hosting**: Cloudflare (DNS/Proxy/SSL) → Next.js App Router di Vercel.
- **Database**: Google Sheets API (**35 tab**: 34 tab `PPIC_Draft_Spreadsheet_v3.xlsx` + `MASTER_LINI`).
- **Delta Skema v4.1 (wajib di `scripts/setup-sheet.ts`)**:
  - `+ MASTER_LINI`: `id, kode_lini, nama, status` + kolom audit.
  - `MASTER_MESIN`: + `kode_proses`.
  - `URUTAN_PROSES`: + `pemicu_mulai` (`SETELAH_1_BATCH` | `SETELAH_SEMUA_BATCH`).
  - `JAM_KERJA`: + `istirahat_mulai`, `istirahat_selesai`.
  - `MASTER_PEKERJA`: + `divisi` (`WAREHOUSE_RM` | `PRODUKSI` | `WAREHOUSE_FG`).
  - `AGENDA`: + `divisi` (`WAREHOUSE_RM` | `PRODUKSI` | `WAREHOUSE_FG`) — menyimpan kebutuhan Man Power per shift RM & FG tanpa menambah tab baru.
  - `LOG_FC`: + `is_urgent` (`YA` | `TIDAK`).
  - `SPK_BAHAN`: + `sisa_rol_info`.
- **Concurrency & Rate Limit**: Upstash Redis (`withWriteLock` + rate limiter) + optimistic lock kolom `version`.
- **Real-Time**: Smart Polling (20 detik saat tab aktif + server cache) + tombol *Refresh* manual.
- **Stack**: `bun`, Next.js (App Router, TypeScript strict), Tailwind CSS, Recharts, Zod, `googleapis`, `jose`, `bcryptjs`, Ultracite, Vitest, `agent-browser`.

---

## 3. Peta Menu & Hak Akses (6 Divisi + Super Admin)
User **wajib login** di `/login`. Menu dan izin API ditentukan otomatis oleh akun yang login (tidak ada dropdown ganti peran di produksi).

| Route | Nama Menu | Super Admin | Manager | PPIC | Marketing | Warehouse RM | Produksi | Warehouse FG |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `/` | **Ringkasan** | Full | Read | Full | Read | Read | Read | Read |
| `/forecast` | **Forecast** | Full | Read | Full | Full | — | — | — |
| `/planning` | **Penjadwalan, Roster & Man Power** | Full | Read | Full (Semua Tab) | — | Tab 2 & 3 (RM) | Tab 2 & 3 (Prod) | Tab 2 & 3 (FG) |
| `/spk` | **Tracking SPK & Bahan** | Full | Read | Terbit/Revisi/Batal/Tutup | — | Isi/Edit Serah RM | Isi/Edit Terima RM | — |
| `/gudang-rm` | **Warehouse RM** | Full | Read | Read | — | Full (`LOG_RM`) | — | — |
| `/produksi` | **Laporan Produksi** | Full | Read | Read / Koreksi | — | — | Full (Shift/Batch/WIP) | — |
| `/gudang-fg` | **Warehouse FG** | Full | Read | Read | — | — | — | Full (Verifikasi & Kirim) |
| `/master` | **Data Master Terpadu** | Full | — | Full (Semua Tab) | — | Tab `MASTER_RM` | Tab Lini/Proses/Mesin | — |
| `/users` | **Pengguna & Log Aktivitas** | Full (User + Log) | Tab Log (Read) | Tab Log (Read) | — | — | — | — |

---

## 4. Aturan Bisnis Final & Konsisten

### 4.1 Aturan Emas CRUD Universal
Setiap data input di seluruh halaman dan seluruh tab Master Data **wajib** memiliki:
- **Tambah**, **Edit (*pre-filled*)**, dan **Hapus (*soft-delete* via modal konfirmasi `rounded-xl` dengan alasan wajib)**.
- Pengecualian hanya pada data terkunci aturan bisnis (SPK `SELESAI`/`BATAL`, satuan yang sedang dipakai, dan peran `MANAGER` read-only).
- Pemulihan data terhapus (*restore*) hanya oleh **Super Admin**.

### 4.2 Forecast, Target, Bahan, OEE, FEFO & Variance (Rumus Tunggal)
```text
stok = sum(AWAL + IN - OUT) pada baris tidak terhapus (stok minus & tanggal masa depan ditolak)
forecast = baris terbaru per (kode_produk, tanggal_kirim)
target_periode = max(0, F - stok_awal_periode + (MTS ? safety_stock : 0))
sisa = max(0, target_periode - hasil)
pcs_per_batch = total_qty_PER_BATCH_bahan_bersatuan_GRAM * rendemen / neto_gr
batch = ceil(sisa / pcs_per_batch * 2) / 2
kebutuhan = qty * (PER_BATCH ? batch : floor(batch * pcs_per_batch))
rol_diserahkan = ceil(kebutuhan_dalam_rol)
capaian_kirim_total = sum(min(K_i, F_i)) / sum(F_i)
total_pcs = karton * pcs_per_karton + pcs_receh
no_spk = urut_bulan(3)/kode_produk/floor(gram_PER_BATCH/1000)/kode_formula/bulan(2)
kode_batch = juldate(3) YY nomor_batch kode_produk
waktu_rencana = menit_shift - istirahat - henti_terencana
A = (waktu_rencana - downtime) / waktu_rencana
P = total_pcs / (pcs_per_menit * (waktu_rencana - downtime))
Q = (total_pcs - reject_pcs) / total_pcs   [reject_pcs_dari_gram = gram / neto_gr]
OEE = A * P * Q                            [pembagi 0 -> DATA_BELUM_LENGKAP]
variance_pct = ((hasil_aktual - total_rencana_pcs) / total_rencana_pcs) * 100
```
- **Urgent Forecast**: Marketing centang `is_urgent = YA` → notifikasi prioritas tinggi ke PPIC (jadwal berjalan tidak bergeser otomatis). Revisi pasca-SPK terbit memberi tanda **Tinjau** pada SPK.
- **Sisa rol kemasan di Produksi**: dipakai lanjut untuk SPK berikutnya (dicatat di `sisa_rol_info`, tidak dikembalikan ke stok RM).
- **FEFO Alert**: Pengiriman FG mengurutkan batch dari `expired` terdekat; stok FG dengan sisa simpan < 90 hari memicu peringatan & notifikasi.
- **Variance Rendemen**: Jika `|variance_pct| > 5%`, disorot di Ringkasan & memicu notifikasi Manager/PPIC.

### 4.3 SPK (Column-Level RBAC, 8 Status, & Handshake Bahan)
- **Hanya PPIC** (dan Super Admin) yang menerbitkan, merevisi header, membatalkan, menyetujui substitusi, dan menutup SPK (`SELESAI`).
- **Column-Level RBAC**: Warehouse RM hanya isi/edit kolom serah bahan & konfirmasi retur (`SPK_BAHAN`), Produksi hanya isi/edit konfirmasi terima bahan, pengajuan tambahan (`KURANG`) / pengembalian (`RETUR`), & laporan shift, Warehouse FG hanya isi/edit verifikasi & pallet (`HASIL_BATCH`).
- **Two-Step Handshake Tambahan & Pengembalian Bahan**:
  - **Tambahan (`KURANG`)**: Produksi ajukan → notifikasi RM → RM serahkan → Produksi konfirmasi terima (`LOG_RM OUT`).
  - **Pengembalian (`RETUR`)**: Produksi ajukan → notifikasi RM → RM konfirmasi fisik diterima (`LOG_RM IN`).
- **8 Status**: `TERBIT` → `BAHAN_KURANG` / `BAHAN_DICEK` → `BAHAN_DITERIMA` → `DIPROSES` → `MENUNGGU_FG` → `SELESAI` (+ `BATAL` sebelum `BAHAN_DITERIMA`). `SELESAI` & `BATAL` *immutable*.
- **Cetak SPK A4 (`@media print`)**: Logo PT. Bionic Natura, No. SPK, rincian bahan, kotak cek mesin kosong, dan footnote verifikasi sistem.

### 4.4 Kondisi Aktual Lapangan (Multi-Hari, Parsial, WIP, Changeover, Edit Pasca-FG)
- **SPK Multi-Hari & Verifikasi Parsial**: 1 SPK bisa lintas hari/shift (`LANJUT` → `SELESAI`); hasil parsial tiap shift bisa langsung diverifikasi Warehouse FG.
- **Serah-Terima Bahan Bertahap**: Warehouse RM boleh serah bahan parsial per hari/shift; Produksi mulai proses & lapor begitu tahap pertama dikonfirmasi, sambil melacak sisa bahan belum diserahkan.
- **WIP Menginap**: Hari 1 dicatat `LANJUT` + catatan WIP; saat dipacking Hari 2, `juldate` & `expired` mengikuti tanggal packing Hari 2 pada SPK yang sama.
- **Changeover Tengah Shift**: 1 Laporan Produksi per SPK per shift per mesin agar OEE akurat per produk & agregat shift/mesin.
- **Edit Laporan Pasca-Verifikasi FG**: Produksi boleh edit laporan yang sudah diverifikasi (wajib alasan) → status batch berubah menjadi `MENUNGGU_VERIFIKASI_ULANG` + memicu notifikasi ke **Warehouse FG** & **PPIC**.

### 4.5 Penjadwalan Kalender, Skenario Lini/Proses, & Roster Man Power 3 Divisi
- **Skenario Lini & Proses di `/master`** (akses PPIC, Produksi, Super Admin):
  - `MASTER_LINI` (dinamis), `DETAIL_PROSES`, `URUTAN_PROSES` (`pemicu_mulai`: `SETELAH_1_BATCH` / `SETELAH_SEMUA_BATCH` + `jeda_jam`), `MASTER_MESIN` (`kode_proses`, `operator_per_mesin`), `KECEPATAN_MESIN` (`pcs_per_menit`, `menit_ganti`), dan `JAM_KERJA` (`mulai`, `selesai`, `istirahat_menit`, `istirahat_mulai`, `istirahat_selesai` — mesin jeda saat istirahat tetap).
- **Di `/planning` (3 Tab)**:
  - **Tab 1 — Kalender & Generate Jadwal Produksi 1 Minggu**: PPIC pilih minggu → centang tanggal & shift aktif → klik **Generate Jadwal Produksi Otomatis** dari target, atau klik tanggal di kalender untuk input/edit/hapus manual. Engine menghitung alokasi mesin paralel, `SETELAH_1_BATCH` pipelining, jeda istirahat, dan kebutuhan **Man Power per shift untuk 3 divisi (Warehouse RM, Produksi, Warehouse FG)**.
  - **Tab 2 — Generate Roster Shift & Penugasan**: Aktif setelah Jadwal Produksi 1 Minggu tersedia. Tombol **Generate Roster Shift** (3-Shift 4 grup / Long-Shift 3 grup, anti shift malam beruntun, peringatan lembur > 4 jam/hari atau > 18 jam/minggu) + penempatan nama operator per divisi (`RM`, `Produksi`, `FG`), tandai `KURANG_OPERATOR` + saran kandidat pengganti aman. Masing-masing divisi bisa edit/hapus penugasan divisinya sendiri.
  - **Tab 3 — Pekerja & Cuti (RM, Produksi, FG)**: CRUD lengkap `MASTER_PEKERJA` (dengan kolom `divisi`: `WAREHOUSE_RM`, `PRODUKSI`, `WAREHOUSE_FG`), `KEMAMPUAN`, dan `CUTI`.

### 4.6 Notifikasi Ketidaksesuaian Real-Time (Role-Scoped & Deep-Link)
- Dihitung real-time dari kondisi data aktif (tanpa tab Sheets tambahan), otomatis hilang saat masalah selesai.
- Difilter sesuai lingkup user & klik langsung mengarah ke halaman/tab terkait.

---

## 5. Keamanan & Audit Trail (Security by Design)
- Wajib login di `/login`; JWT HS256 di cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
- **1 Jam Idle / Maks 6 Jam Online**: `exp = min(now + 1 jam, session_start + 6 jam)`. Perpanjangan (`POST /api/auth/refresh`) **hanya dipicu oleh aktivitas nyata user** (klik, ketik, navigasi, scroll), bukan oleh Smart Polling.
- Password `bcryptjs`, wajib ganti awal (`wajib_ganti = YA`), kunci 15 menit setelah 5x salah + rate limit Redis, pencabutan instan via `token_version`.
- Server-side RBAC + cek header `Origin` untuk anti-CSRF + sanitasi anti-formula injection Google Sheets (`RAW`).
- Semua aksi tercatat otomatis ke `LOG_AKTIVITAS` (tampil di tab `Log Aktivitas` pada `/users` untuk Super Admin, Manager, & PPIC).
