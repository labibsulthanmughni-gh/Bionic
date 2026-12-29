# TASKS: Plant Operation (PT. Bionic Natura — v4.1)

Sumber kebenaran: `PRD_Plant_Operation_v4.md`, `SPEK_FITUR.md`, dan `DESIGN.md`.

---

## Tahap 1: Planning
- [x] Interview menyeluruh (`/grill-me`) — hak akses, skenario proses, keamanan 1j/6j, kondisi aktual lapangan, notifikasi, dan penyederhanaan struktur menu
- [x] `PRD_Plant_Operation_v4.md` (v4.1 — tersinkronisasi penuh)
- [x] `SPEK_FITUR.md` (v4.1 — 9 route final tanpa duplikasi)
- [x] `DESIGN.md` (palet warna unik per variabel + standar CRUD universal)
- [x] `TASKS.md` (roadmap 6 tahapan)
- [ ] **Persetujuan final user atas Tahap 1 sebelum merapikan Tahap 2**

---

## Tahap 2: Frontend Development (Refaktor Prototype Sesuai v4.1)
- [ ] **F2.1 Rapikan Navigasi & Hapus Route Lama**: Hapus `/skenario-proses`, `/roster`, `/logs` terpisah; perbarui `AppShell` ke 9 menu final (`/`, `/forecast`, `/planning`, `/spk`, `/gudang-rm`, `/produksi`, `/gudang-fg`, `/master`, `/users`)
- [ ] **F2.2 Warna Unik per Variabel di Ringkasan (`/`)**: Perbarui 6 KPI Strip & 4 Recharts agar setiap variabel (Forecast, Jadwal, RM, Produksi, FG, Kirim, OEE, Reject, Downtime) punya warna unik sesuai `DESIGN.md`
- [ ] **F2.3 `/forecast` Terpisah**: CRUD lengkap (Tambah, Edit *pre-filled*, Hapus beralasan) + penanda **Urgent**
- [ ] **F2.4 `/planning` (3 Tab Terpadu)**:
  - Tab 1: Bar **Generate Jadwal Produksi 1 Minggu** + **Kalender Interaktif** (klik tanggal input/edit/hapus jadwal manual) + kebutuhan Man Power 3 divisi (RM, Produksi, FG)
  - Tab 2: **Generate Roster Shift & Penugasan** (3-Shift / Long-Shift, filter RM/Produksi/FG, `KURANG_OPERATOR` + saran aman, Edit/Hapus per divisi)
  - Tab 3: **Pekerja & Cuti (RM, Produksi, FG)** — CRUD lengkap
- [ ] **F2.5 `/master` Terpadu**: Gabungkan tab `Lini`, `Proses & Urutan (pemicu_mulai)`, `Mesin & Kecepatan` ke `/master`, dan pastikan **semua tab** punya Tambah + Edit (*pre-filled*) + Hapus (`ConfirmDeleteModal`)
- [ ] **F2.6 `/users` (2 Tab)**: Gabungkan `Kelola Pengguna` (Super Admin) + `Log Aktivitas` (Super Admin, Manager, PPIC)
- [ ] **F2.7 Konsistensi CRUD Universal**: Pastikan `/spk`, `/gudang-rm`, `/produksi` (khusus Laporan Shift tanpa Roster), dan `/gudang-fg` semuanya memiliki Edit (*pre-filled*) + Hapus (`ConfirmDeleteModal`)
- **Selesai jika**: `bun run build` lulus & user menyetujui seluruh 9 layar prototype di laptop & HP.

---

## Tahap 3: Backend Development (Database, Auth, Domain Engine, API)
- [ ] **B3.1 Skema Sheets & Seed**: Update `scripts/setup-sheet.ts` (35 tab termasuk `MASTER_LINI`, `MASTER_MESIN.kode_proses`, `URUTAN_PROSES.pemicu_mulai`, `JAM_KERJA.istirahat_mulai/selesai`, `MASTER_PEKERJA.divisi`) + `scripts/seed-example.ts` (data contoh + 7 akun)
- [ ] **B3.2 Auth & Security**: `middleware.ts`, `/api/auth/login`, `/refresh` (activity-based 1j idle / 6j maks), `/logout`, `/password`, bcrypt, lock 5x salah 15 menit, `token_version`, rate limit Redis, CSRF Origin check, anti-formula injection
- [ ] **B3.3 Audit Log & Notifikasi Real-Time**: Helper `logActivity()` otomatis ke `LOG_AKTIVITAS` + generator notifikasi role-scoped & deep-link (termasuk FEFO < 90 hari, variance > ±5%, verifikasi ulang FG/PPIC)
- [ ] **B3.4 Domain Engine + 13 Kasus Uji Wajib (PRD 15.9)**: Target MTS/MTO, `pcs_per_batch`, batch 0,5, jadwal paralel + `SETELAH_1_BATCH` pipelining + jeda istirahat, Man Power 3 divisi, SPK 8 status + column-level RBAC, OEE packing, Roster 3-shift/long-shift + saran pengganti aman
- [ ] **B3.5 API Routes Lengkap**: `/api/dashboard`, `/api/forecast`, `/api/planning`, `/api/schedule/calculate`, `/api/roster/generate`, `/api/spk/**`, `/api/gudang-rm`, `/api/produksi`, `/api/gudang-fg`, `/api/master`, `/api/users`, `/api/logs`

---

## Tahap 4: Integration
- [ ] Sambungkan seluruh 9 halaman ke API nyata + hapus dropdown preview peran + aktifkan Smart Polling (20 dtk) & activity-based token refresh

---

## Tahap 5: Testing & Security Audit
- [ ] `bunx vitest run` (seluruh unit/domain test + 13 kasus uji PRD 15.9)
- [ ] E2E browser test (7 akun login, 401/403 RBAC, CRUD Edit/Hapus di semua modul, alur SPK multi-hari & verifikasi ulang FG, tampilan HP & laptop)
- [ ] `/security-audit` & `bunx ultracite check` + `bun run build`

---

## Tahap 6: Deploy
- [ ] Commit bersih & push ke `https://github.com/labibsulthanmughni-gh/Bionic.git`
- [ ] Deploy ke Vercel + Environment Variables + domain Cloudflare DNS
