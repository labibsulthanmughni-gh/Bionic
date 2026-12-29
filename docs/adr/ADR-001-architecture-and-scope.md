# ADR-001: Arsitektur Infrastruktur & Cakupan Rilis v1

- **Status**: Disetujui (29 Desember 2026)
- **Konteks**: PT. Bionic Natura membutuhkan satu aplikasi web (**Plant Operation**) untuk menggantikan input manual di spreadsheet oleh 6 divisi (Manager, PPIC, Marketing, Warehouse RM, Produksi, Warehouse FG) + 1 Super Admin.
- **Keputusan**:
  1. **Cakupan v1 (Full End-to-End)**: Seluruh alur Forecast → Jadwal Produksi Mingguan & Man Power → Roster Shift → SPK → Serah/Terima Bahan RM → Laporan Produksi & WIP → Verifikasi FG & FEFO → Ringkasan Manager wajib hidup penuh di v1.
  2. **Infrastruktur Hybrid**: Cloudflare (DNS/Proxy/SSL) → Next.js App Router di Vercel → Upstash Redis (distributed write lock, cache, rate limit) → Google Sheets API (35 tab sebagai Single Source of Truth).
  3. **Browser Tidak Pernah Akses Sheets**: Semua baca/tulis melalui server Next.js dengan Service Account.
- **Konsekuensi**: Perlu strategi caching server-side dan batch read agar kuota Google Sheets API (60 req/menit) tidak habis saat Smart Polling aktif di banyak perangkat.
