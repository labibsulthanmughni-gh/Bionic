# Design System: Plant Operation (PT. Bionic Natura)

## 1. Identitas Visual & Prinsip (`/impeccable` Operate Mode + `/antislop`)
- **Judul Aplikasi**: **Plant Operation** (logo resmi **PT. Bionic Natura** `/logo-bionic.png`).
- **Prinsip**: *Industrial Clean* — kontras tinggi, setiap variabel metrik memiliki warna unik yang bermakna (*distinct variable encoding*), tanpa kartu/teks generik.
- **Responsif**: Tanpa *horizontal scroll* di laptop & HP (kecuali Cetak A4 SPK).

---

## 2. Palet Warna Brand, Peran, & Variabel Unik
### Brand & Permukaan
- **Navy Brand**: `#1F1E4A` (Header brand, identitas logo)
- **Teal Primary**: `#0F766E` (Aksi utama, fokus input)
- **Canvas**: `#EEF3F0` (Light) / `#0F172A` (Dark)
- **Surface**: `#FFFFFF` (Light) / `#1E293B` (Dark)

### Warna Unik per Variabel Dashboard & Divisi
| Variabel / Divisi | Warna Hex | Kelas Tailwind |
| --- | --- | --- |
| **Super Admin** | Navy `#1F1E4A` | `bg-[#1F1E4A]` |
| **Manager / OEE** | Deep Teal `#0F766E` | `bg-[#0F766E]` / `#0F766E` |
| **Marketing / Forecast** | Sky Blue `#0284C7` | `bg-sky-600` / `#0284C7` |
| **PPIC / Jadwal** | Indigo `#4F46E5` | `bg-indigo-600` / `#4F46E5` |
| **Warehouse RM / Bahan** | Amber `#D97706` | `bg-amber-600` / `#D97706` |
| **Produksi / Output** | Emerald `#059669` | `bg-emerald-600` / `#059669` |
| **Warehouse FG / Stok FG** | Violet `#7C3AED` | `bg-violet-600` / `#7C3AED` |
| **Pengiriman / Delivery** | Cyan `#0891B2` | `bg-cyan-600` / `#0891B2` |
| **Reject / Kritis** | Rose `#E11D48` | `bg-rose-600` / `#E11D48` |
| **Downtime / Mesin** | Orange `#EA580C` | `bg-orange-600` / `#EA580C` |

---

## 3. Tipografi
- **UI & Headings**: `Plus Jakarta Sans`
- **Angka, KPI, Kode Produk/RM/SPK/Batch, Jam**: `JetBrains Mono` dengan `font-variant-numeric: tabular-nums`.

---

## 4. Standar Komponen & Aturan Emas CRUD
1. **Sudut Seragam**: Semua kartu, tabel, form, dan modal pop-up memakai `rounded-xl`.
2. **Standar Form**: Label selalu **di atas input**, **`*` merah** jika wajib, `placeholder` berisi **contoh pengisian**, dropdown untuk seluruh pilihan berulang.
3. **Konsistensi CRUD Universal**: Setiap tabel input di seluruh aplikasi memiliki tombol **Tambah** (label spesifik), **Edit (*pre-filled*)**, dan **Hapus** (membuka `ConfirmDeleteModal` `rounded-xl` dengan alasan wajib).
4. **Topbar**: Badge divisi user login, lonceng **Notifikasi Role-Scoped** (klik langsung ke halaman terkait), **Smart Polling (20 dtk)** + *Refresh*, toggle Light/Dark, dan **Logout**.
5. **Anti-Slop Quality Locks (`/antislop` DURING)**:
   - **Zero Generic Empty States**: Setiap daftar kosong menampilkan konteks singkat + 1 tombol aksi langsung (bukan hanya *"Belum ada data"*).
   - **KPI Micro-Hierarchy**: Setiap angka KPI wajib menampilkan satuan & patokan target/ambang (mis. `Target ≥ 80%`, `Ambang ±5%`, `< 90 hari`).
   - **Mobile-First Card Fallback**: Di layar HP (`< 640px`), tabel lebar otomatis beralih menjadi kartu ringkas agar bebas *horizontal scroll*.

---

## 5. Visualisasi Ringkasan (`Recharts` — 4 Lapisan)
1. **Lapisan 1**: 6 KPI Strip Alur Divisi dengan 6 warna variabel unik (Sky, Indigo, Amber, Emerald, Violet, Cyan).
2. **Lapisan 2**: `AreaChart` Kumulatif (Produksi Emerald, Kirim Cyan, Target Navy) + `RadialBarChart` OEE Gauge (Teal).
3. **Lapisan 3**: `PieChart` Donut Reject (Rose/Amber/Navy/Teal/Slate) + `BarChart` Pareto Downtime (Orange) + Panel Perlu Tindakan.
4. **Lapisan 4**: Kartu Produk Aktif (dual bar + variance rendemen + freshness) + Kalender Produksi Bulanan + *Batch Traceability*.
