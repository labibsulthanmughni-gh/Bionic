# Design System: Plant Operation Dashboard (PT. Bionic Natura)

## 1. Prinsip Desain
- **Industrial Clean**: Tampilan bersih, kontras tinggi, minim distraksi agar operator lantai produksi, PPIC, gudang, dan manager dapat membaca data secara cepat dan akurat.
- **Responsif**: Mendukung layar laptop/monitor kontrol dan HP (tanpa *horizontal scroll*, kecuali mode cetak SPK).
- **UI Library**: Menggunakan komponen dari **affectui** (via MCP) dan **Tailwind CSS**.

## 2. Palet Warna (Light-First + Dark Mode Toggle)
Selaras dengan identitas visual pada `PPIC_Draft_Spreadsheet_v3.xlsx`:

| Token | Light Mode | Dark Mode | Penggunaan |
| --- | --- | --- | --- |
| `--bg-canvas` | `#F8FAFC` | `#0F172A` | Latar belakang utama halaman |
| `--bg-surface` | `#FFFFFF` | `#1E293B` | Kartu, tabel, modal, sidebar |
| `--text-primary` | `#0F172A` | `#F8FAFC` | Teks utama & judul |
| `--text-secondary` | `#64748B` | `#94A3B8` | Label, metadata, kolom sistem |
| `--primary` | `#0F766E` | `#14B8A6` | Tombol utama, tab aktif, header kunci |
| `--border` | `#E2E8F0` | `#334155` | Garis pemisah & border tabel |

### Warna Status Semantik
- **Aman / On-Track / Selesai**: Emerald `#10B981`
- **Menipis / Warning / Proses**: Amber `#F59E0B`
- **Kurang / Downtime / Reject / Ditolak**: Rose `#EF4444`

## 3. Tipografi
- **UI & Headings**: `Plus Jakarta Sans` (fallback: `Inter`, `system-ui`, `sans-serif`)
- **Angka, KPI, Kode Produk/SPK/Batch**: `JetBrains Mono` (fallback: `Geist Mono`, `monospace`)
  - Wajib menggunakan `font-variant-numeric: tabular-nums` pada seluruh tabel, kartu KPI, dan angka stok/target agar sejajar vertikal.

## 4. Layout & Navigasi
- **App Shell**: Sidebar navigasi kiri (collapsible di desktop, drawer di mobile) + Topbar (judul halaman, indikator *Smart Polling* / waktu update terakhir, tombol *Refresh*, toggle Dark Mode, dan profil user).
- **Ringkasan (Manager & All)**:
  - 6 kotak alur divisi dengan *Real-time Division Freshness*.
  - Daftar *Perlu Tindakan* (persetujuan substitusi, bahan kurang, SPK siap tutup).
  - Kartu Produk (progress bar Produksi/Target, Kirim/Forecast, status bahan).
  - Analitik Manager: OEE (*Availability × Performance × Quality*), Pareto *Downtime* & *Reject*, serta *Batch Traceability*.
